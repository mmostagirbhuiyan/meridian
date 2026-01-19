import { useState, useCallback, useRef, useEffect } from 'react';
import * as webllm from '@mlc-ai/web-llm';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface UseWebLLMReturn {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  loadProgress: number;
  loadModel: () => Promise<void>;
  chatCompletion: (messages: ChatMessage[], onChunk?: (text: string) => void) => Promise<string>;
  reset: () => void;
  isSupported: boolean;
  isMobile: boolean;
}

const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';

// Detect mobile devices
function detectMobile(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;

  const userAgent = navigator.userAgent || navigator.vendor || '';

  // Check for common mobile indicators
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS/i;

  // Check for touch capability combined with small screen (tablets might have touch but larger screens)
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 768;

  return mobileRegex.test(userAgent) || (isTouchDevice && isSmallScreen);
}

// Check WebGPU support
function checkWebGPUSupport(): boolean {
  if (typeof navigator === 'undefined') return false;
  return !!navigator.gpu;
}

export function useWebLLM(): UseWebLLMReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const engineRef = useRef<webllm.MLCEngine | null>(null);

  // Proactive WebGPU and mobile detection on mount
  useEffect(() => {
    const mobile = detectMobile();
    const supported = checkWebGPUSupport();

    setIsMobile(mobile);
    setIsSupported(supported);

    if (!supported) {
      if (mobile) {
        setError('WebGPU is not available on this mobile browser. The AI Advisor requires a desktop browser with WebGPU support.');
      } else {
        setError('WebGPU is not supported in this browser. Please use Chrome or Edge (version 113+) with WebGPU enabled.');
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.unload();
        engineRef.current = null;
      }
    };
  }, []);

  const loadModel = useCallback(async () => {
    if (isReady || isLoading) return;

    setIsLoading(true);
    setError(null);
    setLoadProgress(0);

    try {
      // Check for WebGPU support
      if (!navigator.gpu) {
        throw new Error('WebGPU is not supported in this browser. Please use Chrome or Edge with WebGPU enabled.');
      }

      // Initialize progress callback
      const initProgressCallback: webllm.InitProgressCallback = (report) => {
        if (report.progress !== undefined) {
          setLoadProgress(report.progress * 100);
        }
      };

      // Create engine instance
      const engine = await webllm.CreateMLCEngine(MODEL_ID, {
        initProgressCallback,
      });

      engineRef.current = engine;
      setIsReady(true);
      setLoadProgress(100);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load model';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [isReady, isLoading]);

  const chatCompletion = useCallback(
    async (messages: ChatMessage[], onChunk?: (text: string) => void): Promise<string> => {
      if (!engineRef.current) {
        throw new Error('Model not loaded. Please load the model first.');
      }

      try {
        let fullResponse = '';

        // Use streaming completion
        const completion = await engineRef.current.chat.completions.create({
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          stream: true,
          temperature: 0.7,
          max_tokens: 512,
        });

        // Process stream
        for await (const chunk of completion) {
          const delta = chunk.choices[0]?.delta?.content || '';
          if (delta) {
            fullResponse += delta;
            if (onChunk) {
              onChunk(delta);
            }
          }
        }

        return fullResponse;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Chat completion failed';
        throw new Error(errorMessage);
      }
    },
    []
  );

  const reset = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.unload();
      engineRef.current = null;
    }
    setIsReady(false);
    setIsLoading(false);
    setError(null);
    setLoadProgress(0);
  }, []);

  return {
    isLoading,
    isReady,
    error,
    loadProgress,
    loadModel,
    chatCompletion,
    reset,
    isSupported,
    isMobile,
  };
}
