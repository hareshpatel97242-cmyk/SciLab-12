import React from 'react';

interface FormattedAiTextProps {
  text: string;
  className?: string;
  boldClassName?: string;
  headingClassName?: string;
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
};

function toSuperscript(str: string): string {
  const trimmed = str.trim();
  if (/^\\?(circ|degree)$/i.test(trimmed)) return '°';
  let mapped = '';
  for (const ch of trimmed) {
    if (SUPERSCRIPT_MAP[ch]) {
      mapped += SUPERSCRIPT_MAP[ch];
    } else {
      return `^(${trimmed})`;
    }
  }
  return mapped;
}

function toSubscript(str: string): string {
  const trimmed = str.trim();
  let mapped = '';
  for (const ch of trimmed) {
    if (SUBSCRIPT_MAP[ch]) {
      mapped += SUBSCRIPT_MAP[ch];
    } else {
      return trimmed;
    }
  }
  return mapped;
}

function replaceLatexFrac(input: string): string {
  let result = input;
  // Iteratively resolve \frac{num}{den}, \dfrac{num}{den}, \tfrac{num}{den} including nested single-level braces
  const fracRegex = /\\[dt]?frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;
  for (let pass = 0; pass < 3; pass++) {
    const next = result.replace(fracRegex, '($1 / $2)');
    if (next === result) break;
    result = next;
  }
  return result;
}

export function cleanLatexAndSymbols(input: string): string {
  if (!input) return '';

  let out = input
    // Strip markdown code block fences and inline backticks
    .replace(/```[a-zA-Z]*\n?/g, '')
    .replace(/```/g, '')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/`/g, '')
    // Strip LaTeX math block/inline delimiters
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]*?)\$/g, '$1')
    .replace(/\$/g, '')
    .replace(/\\\[([\s\S]*?)\\\]/g, '$1')
    .replace(/\\\(([\s\S]*?)\\\)/g, '$1')
    .replace(/\\\[|\\\]|\\\(|\\\)/g, '');

  // Resolve \frac{...}{...}
  out = replaceLatexFrac(out);

  // Common LaTeX wrapper commands
  out = out
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\(?:text|mathrm|mathbf|mathit|mathsf|textbf|textit|ce|operatorname)\{([^{}]*)\}/g, '$1')
    // LaTeX spacing & sizing commands
    .replace(/\\(?:quad|qquad|left|right|big|Big|bigg|Bigg|displaystyle)\b/g, ' ')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/\\\\/g, '\n')
    // Greek letters & physics/chemistry symbols
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\delta\b/g, 'δ')
    .replace(/\\Phi\b/g, 'Φ')
    .replace(/\\(?:phi|varphi)\b/g, 'φ')
    .replace(/\\Theta\b/g, 'Θ')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\Lambda\b/g, 'Λ')
    .replace(/\\lambda\b/g, 'λ')
    .replace(/\\nu\b/g, 'ν')
    .replace(/\\mu\b/g, 'μ')
    .replace(/\\Omega\b/g, 'Ω')
    .replace(/\\omega\b/g, 'ω')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\gamma\b/g, 'γ')
    .replace(/\\Gamma\b/g, 'Γ')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\Pi\b/g, 'Π')
    .replace(/\\rho\b/g, 'ρ')
    .replace(/\\sigma\b/g, 'σ')
    .replace(/\\Sigma\b/g, 'Σ')
    .replace(/\\eta\b/g, 'η')
    .replace(/\\tau\b/g, 'τ')
    .replace(/\\(?:varepsilon|epsilon)\b/g, 'ε')
    .replace(/\\psi\b/g, 'ψ')
    .replace(/\\Psi\b/g, 'Ψ')
    // Operators & arrows
    .replace(/\\times\b/g, '×')
    .replace(/\\div\b/g, '÷')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\bullet\b/g, '•')
    .replace(/\\propto\b/g, '∝')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\equiv\b/g, '≡')
    .replace(/\\sim\b/g, '~')
    .replace(/\\(?:leq|le)\b/g, '≤')
    .replace(/\\(?:geq|ge)\b/g, '≥')
    .replace(/\\(?:neq|ne)\b/g, '≠')
    .replace(/\\pm\b/g, '±')
    .replace(/\\mp\b/g, '∓')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\(?:rightarrow|longrightarrow|to)\b/g, '→')
    .replace(/\\(?:leftarrow|longleftarrow)\b/g, '←')
    .replace(/\\Rightarrow\b/g, '⇒')
    .replace(/\\leftrightarrow\b/g, '↔')
    .replace(/\\rightleftharpoons\b/g, '⇌')
    .replace(/\\uparrow\b/g, '↑')
    .replace(/\\downarrow\b/g, '↓')
    .replace(/\\(?:circ|degree)\b/g, '°')
    .replace(/\\(?:ldots|dots)\b/g, '...')
    // Remaining LaTeX function names like \sin, \cos, \log -> remove leading backslash
    .replace(/\\([a-zA-Z]+)/g, '$1')
    // Superscripts and subscripts -> clean Unicode
    .replace(/\^\{([^{}]+)\}/g, (_m, inner) => toSuperscript(inner))
    .replace(/\^([0-9+-]|°|\\circ)/g, (_m, inner) => (inner === '°' || inner === '\\circ' ? '°' : toSuperscript(inner)))
    .replace(/\\_([0-9]+)|_\{([^{}]+)\}/g, (_m, g1, g2) => toSubscript(g1 ?? g2 ?? ''))
    .replace(/_([0-9])/g, (_m, d) => toSubscript(d))
    // Strip markdown italic underscores like _word_ while preserving variable names if any
    .replace(/(^|\s)_([^_\n]+?)_(?=\s|$|[.,!?;:])/g, '$1$2')
    // Strip leftover curly braces from LaTeX
    .replace(/[{}]/g, '');

  return out;
}

export function cleanAiTextForCopy(input: string): string {
  return cleanLatexAndSymbols(input)
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s\*\s/g, ' × ')
    .replace(/\*/g, '')
    .replace(/^[ \t]*[-]\s+/gm, '• ')
    .trim();
}

function stripAllStrayFormatting(segment: string): string {
  return segment
    .replace(/\s\*\s/g, ' × ')
    .replace(/\*+/g, '')
    .replace(/(^|\s)_+|_+(?=\s|$)/g, '$1')
    .replace(/~~/g, '');
}

function renderInlineBold(line: string, boldClassName: string): React.ReactNode {
  // Normalize ***bold italic*** to **bold** and *italic* to plain text first
  const normalized = line
    .replace(/\*\*\*([^*\n]+?)\*\*\*/g, '**$1**')
    .replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '$1');

  const parts = normalized.split(/(\*\*[^*\n]+?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className={boldClassName}>
          {stripAllStrayFormatting(part.slice(2, -2))}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{stripAllStrayFormatting(part)}</React.Fragment>;
  });
}

export const FormattedAiText: React.FC<FormattedAiTextProps> = ({
  text,
  className = '',
  boldClassName = 'font-bold text-white',
  headingClassName = 'font-extrabold text-cyan-300 text-sm mt-1',
}) => {
  const cleaned = cleanLatexAndSymbols(text);
  const lines = cleaned.split('\n');

  return (
    <div className={`space-y-1.5 break-words ${className}`}>
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        // Horizontal rule
        if (/^[-*_]{3,}$/.test(trimmed)) {
          return <hr key={idx} className="border-slate-800 my-1.5" />;
        }

        // Markdown headings (# to ######)
        const headingMatch = trimmed.match(/^#{1,6}\s*(.*)$/);
        if (headingMatch) {
          return (
            <div key={idx} className={headingClassName}>
              {renderInlineBold(headingMatch[1], boldClassName)}
            </div>
          );
        }

        // Blockquotes (> quote)
        const quoteMatch = trimmed.match(/^>\s?(.*)$/);
        if (quoteMatch) {
          return (
            <div key={idx} className="border-l-2 border-cyan-500/50 pl-3 text-slate-300 leading-relaxed">
              {renderInlineBold(quoteMatch[1], boldClassName)}
            </div>
          );
        }

        // Bullet points (* item or - item or • item)
        const bulletMatch = trimmed.match(/^(?:[*-]|•)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-400 font-bold mt-0.5 shrink-0">•</span>
              <span className="flex-1">{renderInlineBold(bulletMatch[1], boldClassName)}</span>
            </div>
          );
        }

        return (
          <div key={idx} className="leading-relaxed">
            {renderInlineBold(rawLine, boldClassName)}
          </div>
        );
      })}
    </div>
  );
};
