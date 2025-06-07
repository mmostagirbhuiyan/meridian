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
  const sliderStyle = {
    background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${progress}%, #4c1d95 ${progress}%, #4c1d95 100%)`
  } as React.CSSProperties;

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
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleRangeChange}
        className="range-slider flex-1"
        style={sliderStyle}
      />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={localValue}
        onChange={handleNumberChange}
        onBlur={handleNumberBlur}
        className={`w-20 ${numberInputClassName}`}
      />
    </div>
  );
};

export default SliderNumberInput;
