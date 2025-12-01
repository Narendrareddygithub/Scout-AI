import React from 'react';

interface KeywordCloudProps {
  keywords: { text: string; value: number }[];
}

const KeywordCloud: React.FC<KeywordCloudProps> = ({ keywords }) => {
  const maxFontSize = 48;
  const minFontSize = 12;

  const max = Math.max(...keywords.map(k => k.value));
  const min = Math.min(...keywords.map(k => k.value));

  const getColor = (value: number) => {
    const sentiment = (value - min) / (max - min);
    if (sentiment > 0.66) return 'text-green-400';
    if (sentiment > 0.33) return 'text-slate-400';
    return 'text-red-400';
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-4">
      {keywords.map(({ text, value }) => (
        <span
          key={text}
          className={getColor(value)}
          style={{
            fontSize: `${minFontSize + ((maxFontSize - minFontSize) * (value - min)) / (max - min)}px`,
            lineHeight: 1,
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
};

export default KeywordCloud;
