import React from 'react';

interface Props {
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
  numberInputClassName?: string;
  className?: string;
}

const SliderNumberInput: React.FC<Props> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  numberInputClassName = '',
  className = ''
}) => {
  const [localValue, setLocalValue] = React.useState<string>(value.toString());

  React.useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const progress = ((value - min) / (max - min)) * 100;

  const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value);
    onChange(num);
    setLocalValue(e.target.value);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalValue(val);
    if (val === '') return;
    const num = Number(val);
    if (!Number.isNaN(num)) {
      onChange(num);
    }
  };

  const handleNumberBlur = () => {
    if (localValue === '') {
      setLocalValue('0');
      onChange(0);
    }
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="relative flex-1 h-2">
        {/* Track background */}
        <div className="absolute inset-0 rounded-full bg-[var(--bg-elevated)]" />
        {/* Progress fill */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-primary)]/70"
          style={{ width: `${progress}%` }}
        />
        {/* Actual range input */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleRangeChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        {/* Thumb indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-[var(--accent-primary)] shadow-md pointer-events-none transition-transform hover:scale-110"
          style={{ left: `calc(${progress}% - 8px)` }}
        />
      </div>
      <div className="relative">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={localValue}
          onChange={handleNumberChange}
          onBlur={handleNumberBlur}
          className={`w-20 text-center font-tabular ${numberInputClassName}`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm pointer-events-none">%</span>
      </div>
    </div>
  );
};

export default SliderNumberInput;
