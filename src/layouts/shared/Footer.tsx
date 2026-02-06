import React from 'react';
import { Layers } from 'lucide-react';

interface FooterProps {
  onShowPrivacy: () => void;
}

const Footer: React.FC<FooterProps> = ({ onShowPrivacy }) => {
  return (
    <>
      {/* Professional Disclaimer */}
      <div className="relative mt-20">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-primary)]/20 to-transparent" />
        <div className="bg-[var(--bg-soft)]">
          <div className="max-w-5xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6 gap-2">
              <h4 className="text-xs font-bold text-[var(--ink-primary)] uppercase tracking-[0.15em] opacity-80">Important Disclosures</h4>
              <span className="text-[9px] text-[var(--ink-faint)] uppercase tracking-[0.2em] font-medium hidden md:block">For Educational Purposes Only</span>
            </div>
            <div className="text-[11px] leading-relaxed space-y-4 text-[var(--ink-tertiary)]">
              <p>
                This model is provided for informational and educational purposes only. It is not intended as investment, tax, or financial advice, nor does it constitute a recommendation to buy or sell any security or make any investment decision. Past performance is not indicative of future results.
              </p>
              <p>
                The projections presented are hypothetical in nature and based on simplified assumptions that may not reflect actual market conditions. Investment returns, property values, and account balances are subject to market volatility and economic factors beyond the scope of this model. Real estate investments involve risks including potential loss of principal, illiquidity, and market fluctuations.
              </p>
              <p>
                Actual results will vary based on market conditions, inflation, tax law changes, contribution limits, withdrawal rules, transaction costs, and numerous other factors not fully captured in this model. Retirement account rules (401k, Roth IRA, HSA) are subject to IRS regulations that may change.
              </p>
              <p className="pt-4 border-t border-[var(--border-subtle)] text-[var(--ink-faint)] italic">
                Before making any investment decisions, consult with qualified financial, tax, and legal advisors. This tool does not constitute an offer or solicitation in any jurisdiction where such activities would be unlawful.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-[var(--border-subtle)] overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full blur-[120px] opacity-[0.04]"
          style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  boxShadow: '0 4px 20px rgba(91, 141, 239, 0.2)',
                }}>
                <Layers className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-[var(--ink-primary)] tracking-tight">Meridian</span>
            </div>

            <div className="flex gap-8 text-caption text-[var(--ink-tertiary)] mb-6">
              <button onClick={onShowPrivacy} className="hover:text-[var(--accent-primary)] transition-colors duration-300">Privacy</button>
              <span className="text-[var(--border-emphasis)]">|</span>
              <a href="mailto:mo@mmostagirbhuiyan.com" className="hover:text-[var(--accent-primary)] transition-colors duration-300">Contact</a>
            </div>

            <p className="text-micro text-[var(--ink-faint)]">
              &copy; {new Date().getFullYear()} Meridian. All projections are estimates and not guarantees.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
