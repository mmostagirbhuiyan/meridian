import { useState, useCallback, useRef, useEffect } from 'react';

// Types for WebLLM - defined here to avoid importing the module
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface WebLLMEngine {
  chat: {
    completions: {
      create: (params: {
        messages: Array<{ role: string; content: string }>;
        stream: boolean;
        temperature: number;
        max_tokens: number;
      }) => AsyncIterable<{
        choices: Array<{ delta?: { content?: string } }>;
      }>;
    };
  };
  unload: () => void;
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
  isChecking: boolean;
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

// Detect iOS Safari specifically
function isIOSSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isWebkit = /WebKit/.test(ua);
  const isChrome = /CriOS/.test(ua);
  const isFirefox = /FxiOS/.test(ua);
  // iOS Safari is WebKit but not Chrome or Firefox
  return isIOS && isWebkit && !isChrome && !isFirefox;
}

// Check if browser is supported for WebLLM
function isBrowserSupported(): { supported: boolean; reason?: string } {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return { supported: false, reason: 'Browser environment not detected' };
  }

  const isMobile = detectMobile();
  const hasWebGPU = checkWebGPUSupport();
  const ua = navigator.userAgent;

  // Desktop with WebGPU - supported
  if (!isMobile && hasWebGPU) {
    return { supported: true };
  }

  // Mobile checks
  if (isMobile) {
    // iOS Safari 26+ has WebGPU support
    if (isIOSSafari() && hasWebGPU) {
      return { supported: true };
    }

    // Android Chrome/Edge with WebGPU
    const isAndroid = /Android/.test(ua);
    const isChrome = /Chrome/.test(ua) && !/Edg/.test(ua);
    const isEdge = /Edg/.test(ua);

    if (isAndroid && (isChrome || isEdge) && hasWebGPU) {
      return { supported: true };
    }

    // Mobile without WebGPU or unsupported browser
    if (!hasWebGPU) {
      return {
        supported: false,
        reason: 'WebGPU is not available on this mobile browser. Try Chrome or Edge on Android, or Safari on iOS 26+.'
      };
    }

    // Has WebGPU but unknown mobile browser - might work but warn
    return { supported: true };
  }

  // Desktop without WebGPU
  return {
    supported: false,
    reason: 'WebGPU is not supported in this browser. Please use Chrome 113+, Edge 113+, or Safari 26+.'
  };
}

export function useWebLLM(): UseWebLLMReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isSupported, setIsSupported] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const engineRef = useRef<WebLLMEngine | null>(null);

  // Proactive browser support detection on mount
  useEffect(() => {
    const mobile = detectMobile();
    const { supported, reason } = isBrowserSupported();

    setIsMobile(mobile);
    setIsSupported(supported);
    setIsChecking(false);

    if (!supported && reason) {
      setError(reason);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        try {
          engineRef.current.unload();
        } catch {
          // Ignore cleanup errors
        }
        engineRef.current = null;
      }
    };
  }, []);

  const loadModel = useCallback(async () => {
    if (isReady || isLoading) return;

    // Double-check support before loading
    const { supported, reason } = isBrowserSupported();
    if (!supported) {
      setError(reason || 'Browser not supported');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadProgress(0);

    try {
      // Dynamic import - only loads WebLLM when actually needed
      // This prevents crashes on unsupported browsers during initial page load
      const webllm = await import('@mlc-ai/web-llm');

      // Initialize progress callback
      const initProgressCallback = (report: { progress?: number }) => {
        if (report.progress !== undefined) {
          setLoadProgress(report.progress * 100);
        }
      };

      // Create engine instance
      const engine = await webllm.CreateMLCEngine(MODEL_ID, {
        initProgressCallback,
      });

      engineRef.current = engine as WebLLMEngine;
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
      try {
        engineRef.current.unload();
      } catch {
        // Ignore cleanup errors
      }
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
    isChecking,
  };
}
