import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // Customize styling to match the "Lights Out" / X monochrome aesthetic
        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed text-[15px]">{children}</p>,
        h1: ({ children }) => <h1 className="text-xl font-black mb-3 mt-5 text-black border-b border-gray-200 pb-2">{children}</h1>,
        h2: ({ children }) => <h2 className="text-lg font-bold mb-2 mt-4 text-black">{children}</h2>,
        h3: ({ children }) => <h3 className="text-md font-bold mb-2 mt-3 text-gray-800 uppercase tracking-wide">{children}</h3>,
        ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1 marker:text-black">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1 marker:text-black font-medium">{children}</ol>,
        li: ({ children }) => <li className="pl-1">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-black pl-4 py-1 my-4 bg-gray-50 text-gray-700 italic font-medium">
            {children}
          </blockquote>
        ),
        code: ({ className, children, ...props }) => {
          const match = /language-(\w+)/.exec(className || '');
          const isInline = !match;
          return isInline ? (
            <code className="bg-gray-100 text-black border border-gray-200 rounded px-1.5 py-0.5 text-xs font-bold font-mono" {...props}>
              {children}
            </code>
          ) : (
            <div className="overflow-x-auto my-4 rounded-lg border border-gray-200 bg-gray-50 p-4 shadow-sm">
              <code className={`text-sm font-mono text-gray-800 ${className}`} {...props}>
                {children}
              </code>
            </div>
          );
        },
        a: ({ href, children }) => (
          <a 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-black font-bold border-b border-black/20 hover:border-black transition-colors break-words"
          >
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-5 border border-gray-200 rounded-lg shadow-sm">
            <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-black text-white font-semibold uppercase tracking-wider text-xs">{children}</thead>,
        tbody: ({ children }) => <tbody className="divide-y divide-gray-200 bg-white">{children}</tbody>,
        tr: ({ children }) => <tr className="hover:bg-gray-50 transition-colors">{children}</tr>,
        th: ({ children }) => <th className="px-4 py-3 whitespace-nowrap">{children}</th>,
        td: ({ children }) => <td className="px-4 py-3 text-gray-700 font-medium">{children}</td>,
        strong: ({ children }) => <strong className="font-black text-black">{children}</strong>,
        hr: () => <hr className="my-6 border-gray-200" />,
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;