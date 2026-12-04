/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home, Sparkles } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      let lang: 'gu' | 'en' | 'hi' = 'gu';
      try {
        const stored = localStorage.getItem('scilab12_app_language');
        if (stored === 'en' || stored === 'hi' || stored === 'gu') {
          lang = stored;
        }
      } catch {
        // ignore storage access issues
      }

      const ui = lang === 'en'
        ? {
            title: 'Unexpected System Error (UI Exception)',
            desc: 'This section could not be loaded due to an unexpected error. You can reload the page to try again.',
            detailsLabel: 'Error Details:',
            hideDetails: 'Hide Details',
            showDetails: 'View Details',
            reload: 'Reload Page',
          }
        : lang === 'hi'
        ? {
            title: 'सिस्टम में त्रुटि आई है (UI Exception)',
            desc: 'किसी अप्रत्याशित समस्या के कारण यह अनुभाग लोड नहीं हो सका। आप रीलोड करके पुनः प्रयास कर सकते हैं।',
            detailsLabel: 'त्रुटि विवरण:',
            hideDetails: 'विवरण छिपाएँ',
            showDetails: 'विवरण देखें',
            reload: 'पुनः लोड करें (Reload)',
          }
        : {
            title: 'સિસ્ટમમાં ક્ષતિ આવી છે (UI Exception)',
            desc: 'કોઈ અણધારી તકલીફને કારણે આ વિભાગ લોડ થઈ શક્યો નથી. તમે રિફ્રેશ કરીને ફરીથી પ્રયાસ કરી શકો છો.',
            detailsLabel: 'Error Details:',
            hideDetails: 'વિગતો છુપાવો',
            showDetails: 'વિગતો જુઓ',
            reload: 'ફરીથી શરૂ કરો (Reload)',
          };

      return (
        <div className="min-h-[400px] flex items-center justify-center p-6 bg-slate-950/90 text-slate-100 rounded-3xl border border-rose-900/50 shadow-2xl m-4">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-rose-950/80 border border-rose-700/60 mx-auto flex items-center justify-center text-rose-400 shadow-lg shadow-rose-950/50">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-slate-100">
                {ui.title}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {ui.desc}
              </p>
            </div>

            {this.state.error && (
              <div className="text-left bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-300 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-rose-400">
                  <span>{ui.detailsLabel}</span>
                  <button
                    onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
                    className="underline text-slate-400 hover:text-slate-200"
                  >
                    {this.state.showDetails ? ui.hideDetails : ui.showDetails}
                  </button>
                </div>
                <p className="font-mono text-[11px] text-rose-300 break-words">
                  {this.state.error.toString()}
                </p>
                {this.state.showDetails && this.state.errorInfo && (
                  <pre className="text-[10px] text-slate-500 overflow-x-auto max-h-32 p-2 bg-slate-950 rounded-xl">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white text-xs font-bold rounded-2xl shadow-lg shadow-sky-950/50 transition flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{ui.reload}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
