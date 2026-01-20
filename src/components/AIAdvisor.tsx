import React, { useState, useRef } from 'react';
import { Bot, Send, Loader2, AlertCircle, Sparkles, MessageCircle, Lightbulb, Monitor, Smartphone } from 'lucide-react';
import { useWebLLM, ChatMessage } from '../hooks/useWebLLM';
import { buildSystemPrompt, buildPortfolioContext, buildUserMessage, getExampleQuestions, PortfolioContext, CalculatorType } from '../utils/financialPrompts';

// Simple markdown parser for bold, italic, and lists
const renderMarkdown = (text: string): React.ReactNode => {
  const lines = text.split('\n');

  return lines.map((line, lineIdx) => {
    // Handle list items
    const listMatch = line.match(/^(\d+\.\s|\*\s|-\s)(.*)$/);
    if (listMatch) {
      const content = parseInlineMarkdown(listMatch[2]);
      return (
        <div key={`line-${lineIdx}-${line.slice(0, 20)}`} className="flex gap-2 ml-2 my-1">
          <span className="text-[var(--ink-tertiary)]">{listMatch[1].trim()}</span>
          <span>{content}</span>
        </div>
      );
    }

    // Regular line with inline formatting
    const content = parseInlineMarkdown(line);
    return (
      <span key={`line-${lineIdx}-${line.slice(0, 20)}`}>
        {content}
        {lineIdx < lines.length - 1 && <br />}
      </span>
    );
  });
};

// Parse inline markdown (bold, italic)
const parseInlineMarkdown = (text: string): React.ReactNode => {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Bold: **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    if (boldMatch && boldMatch.index !== undefined) {
      if (boldMatch.index > 0) {
        parts.push(<span key={key++}>{remaining.slice(0, boldMatch.index)}</span>);
      }
      parts.push(<strong key={key++} className="font-semibold">{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
      continue;
    }

    // Italic: *text*
    const italicMatch = remaining.match(/\*(.+?)\*/);
    if (italicMatch && italicMatch.index !== undefined) {
      if (italicMatch.index > 0) {
        parts.push(<span key={key++}>{remaining.slice(0, italicMatch.index)}</span>);
      }
      parts.push(<em key={key++}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch.index + italicMatch[0].length);
      continue;
    }

    // No more matches, add remaining text
    parts.push(<span key={key++}>{remaining}</span>);
    break;
  }

  return parts.length > 0 ? parts : text;
};

interface AIAdvisorProps {
  portfolioData: PortfolioContext;
  calculatorType?: CalculatorType;
}

interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ portfolioData, calculatorType }) => {
  const { isLoading, isReady, error, loadProgress, loadModel, chatCompletion, isSupported, isMobile, isChecking, isIOSDevice } = useWebLLM();
  const exampleQuestions = getExampleQuestions(calculatorType);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleLoadModel = async () => {
    await loadModel();
  };

  // Show loading while checking browser support
  if (isChecking) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Bot className="w-5 h-5 text-[var(--ink-tertiary)]" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Checking compatibility...</p>
          </div>
        </div>
        <div className="p-8 flex justify-center">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      </div>
    );
  }

  const handleSendMessage = async (question?: string) => {
    const messageText = question || inputValue.trim();
    if (!messageText || isGenerating || !isReady) return;

    // Add user message
    const userMessage: DisplayMessage = { id: Date.now().toString(), role: 'user', content: messageText };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsGenerating(true);
    setStreamingContent('');

    try {
      // Build context and chat messages
      const systemPrompt = buildSystemPrompt();
      const portfolioContext = buildPortfolioContext(portfolioData);
      const fullUserMessage = buildUserMessage(messageText, portfolioContext);

      const chatMessages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: fullUserMessage },
      ];

      // Stream response
      let fullResponse = '';
      await chatCompletion(chatMessages, (chunk) => {
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      });

      // Add assistant message
      setMessages(prev => [...prev, { id: `${Date.now()}-assistant`, role: 'assistant', content: fullResponse }]);
      setStreamingContent('');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to generate response';
      setMessages(prev => [
        ...prev,
        { id: `${Date.now()}-error`, role: 'assistant', content: `Error: ${errorMsg}` },
      ]);
      setStreamingContent('');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // iOS device - show specific message about Safari WebGPU limitations
  // All iOS browsers use WebKit (Apple requirement), and WebKit's WebGPU has critical bugs
  if (isIOSDevice) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/30 flex items-center justify-center">
            <Bot className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Not available on iOS</p>
          </div>
        </div>

        <div className="p-8 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500/10 to-transparent"></div>
            <div className="absolute inset-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-amber-500" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center shadow-lg">
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </div>
          </div>

          <h3 className="text-lg font-semibold text-[var(--ink-primary)] mb-3">
            Not Available on iPhone/iPad
          </h3>

          <p className="text-sm text-[var(--ink-secondary)] max-w-sm mx-auto mb-4 leading-relaxed">
            Safari&apos;s WebGPU implementation has known compatibility issues that cause browser crashes.
            This affects all iOS browsers since they all use Safari&apos;s engine under the hood.
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] mb-4">
            <Monitor className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--ink-secondary)]">
              Use a <span className="font-medium text-[var(--ink-primary)]">desktop browser</span> or <span className="font-medium text-[var(--ink-primary)]">Android device</span>
            </span>
          </div>

          <p className="text-xs text-[var(--ink-faint)] mt-4 max-w-xs mx-auto">
            All other features work great on your iPhone. The AI Advisor is available on desktop Chrome, Edge, Firefox, and Android devices.
          </p>
        </div>
      </div>
    );
  }

  // Android or other mobile device without WebGPU support
  if (isMobile && !isSupported) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center">
            <Bot className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Powered by WebLLM</p>
          </div>
        </div>

        <div className="p-8 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/10 to-transparent"></div>
            <div className="absolute inset-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
              <Monitor className="w-8 h-8 text-[var(--accent-primary)]" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center shadow-lg">
              <Smartphone className="w-4 h-4 text-[var(--ink-faint)]" />
            </div>
          </div>

          <h3 className="text-lg font-semibold text-[var(--ink-primary)] mb-3">
            Browser Update Required
          </h3>

          <p className="text-sm text-[var(--ink-secondary)] max-w-sm mx-auto mb-6 leading-relaxed">
            The AI Advisor requires WebGPU acceleration. On Android, try Chrome or Edge. For the best experience, use a desktop browser.
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)]">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--ink-secondary)]">
              Try <span className="font-medium text-[var(--ink-primary)]">Chrome</span> / <span className="font-medium text-[var(--ink-primary)]">Edge</span> on Android or desktop
            </span>
          </div>

          <p className="text-xs text-[var(--ink-faint)] mt-6 max-w-xs mx-auto">
            All other features work great on your current browser.
          </p>
        </div>
      </div>
    );
  }

  // WebGPU not supported on desktop
  if (error && (error.includes('WebGPU') || !isSupported)) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Bot className="w-5 h-5 text-[var(--ink-tertiary)]" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Powered by WebLLM</p>
          </div>
        </div>

        <div className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[var(--ink-faint)]" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">Browser Not Supported</h3>
          <p className="text-sm text-[var(--ink-tertiary)] max-w-md mx-auto mb-4">
            The AI Advisor requires WebGPU, which is not available in your current browser.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] mb-4">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--ink-secondary)]">
              Try <span className="font-medium text-[var(--ink-primary)]">Chrome 113+</span> or <span className="font-medium text-[var(--ink-primary)]">Edge 113+</span>
            </span>
          </div>
          <p className="text-xs text-[var(--ink-faint)]">
            Safari 26+ and Firefox 130+ also support WebGPU.
          </p>
        </div>
      </div>
    );
  }

  // Model not loaded yet
  if (!isReady && !isLoading) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center">
            <Bot className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Powered by WebLLM</p>
          </div>
        </div>

        <div className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-[var(--accent-primary)]" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">
            Get Personalized Financial Insights
          </h3>
          <p className="text-sm text-[var(--ink-tertiary)] max-w-md mx-auto mb-6">
            Our AI advisor runs entirely in your browser with complete privacy.
            The model is about 500MB and will be downloaded on first use.
          </p>

          <button
            onClick={handleLoadModel}
            className="btn-primary px-6 py-3"
          >
            <Bot className="w-5 h-5" />
            <span>Load AI Advisor</span>
          </button>

          <p className="text-xs text-[var(--ink-faint)] mt-4">
            No data leaves your device. All AI processing happens locally.
          </p>
        </div>
      </div>
    );
  }

  // Loading model
  if (isLoading) {
    return (
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Bot className="w-5 h-5 text-[var(--ink-tertiary)]" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Loading model...</p>
          </div>
        </div>

        <div className="p-8 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-[var(--border-subtle)]"></div>
            <div className="absolute inset-0 rounded-full border-t-2 border-[var(--accent-primary)] animate-spin"></div>
            <div className="absolute inset-3 rounded-full border-r-2 border-[var(--accent-primary)] opacity-60 animate-spin"
              style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>

          <h3 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">
            Loading AI Model
          </h3>
          <p className="text-sm text-[var(--ink-tertiary)] mb-6">
            Downloading and initializing (~500MB)
          </p>

          <div className="max-w-md mx-auto">
            <div className="flex justify-between text-caption mb-2">
              <span className="text-[var(--ink-secondary)]">Progress</span>
              <span className="text-[var(--ink-primary)] font-medium">{loadProgress.toFixed(0)}%</span>
            </div>
            <div className="h-3 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-300"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-[var(--ink-faint)] mt-4">
            This may take a minute on first load. The model will be cached for future use.
          </p>
        </div>
      </div>
    );
  }

  // Chat interface - Model is ready
  return (
    <div className="glass-panel rounded-xl overflow-hidden flex flex-col h-[600px]">
      {/* Header */}
      <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center">
          <Bot className="w-5 h-5 text-[var(--accent-primary)]" />
        </div>
        <div className="flex-1">
          <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
          <p className="text-caption text-[var(--ink-tertiary)]">Ask me anything about your portfolio</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs text-[var(--ink-faint)]">Ready</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-[var(--ink-faint)] mx-auto mb-4 opacity-40" />
            <h4 className="text-sm font-medium text-[var(--ink-secondary)] mb-4">
              Start a conversation about your portfolio
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
              {exampleQuestions.slice(0, 4).map((question) => (
                <button
                  key={question}
                  onClick={() => handleSendMessage(question)}
                  className="text-left px-4 py-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-xs text-[var(--ink-secondary)] hover:border-[var(--accent-primary)]/30 hover:text-[var(--ink-primary)] transition-all group"
                >
                  <Lightbulb className="w-3.5 h-3.5 inline-block mr-2 text-[var(--ink-faint)] group-hover:text-[var(--accent-primary)]" />
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-[var(--accent-primary)]" />
              </div>
            )}
            <div
              className={`max-w-[80%] px-4 py-3 rounded-xl ${
                msg.role === 'user'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--ink-primary)]'
              }`}
            >
              <div className="text-sm leading-relaxed">
                {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
              </div>
            </div>
          </div>
        ))}

        {/* Streaming message */}
        {isGenerating && streamingContent && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <div className="max-w-[80%] px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--ink-primary)]">
              <div className="text-sm leading-relaxed">
                {renderMarkdown(streamingContent)}
                <span className="inline-block w-1 h-4 bg-[var(--accent-primary)] animate-pulse ml-1 align-middle"></span>
              </div>
            </div>
          </div>
        )}

        {/* Generating indicator */}
        {isGenerating && !streamingContent && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <div className="px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)]">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-[var(--ink-faint)] animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-[var(--ink-faint)] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-[var(--ink-faint)] animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your portfolio..."
            disabled={isGenerating}
            className="flex-1 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] text-sm text-[var(--ink-primary)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--accent-primary)]/50 focus:ring-2 focus:ring-[var(--accent-primary)]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isGenerating}
            className="px-4 py-3 rounded-xl bg-[var(--accent-primary)] text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
        <p className="text-xs text-[var(--ink-faint)] mt-2 text-center">
          AI responses are for educational purposes only. Consult a professional advisor.
        </p>
      </div>
    </div>
  );
};

export default AIAdvisor;
