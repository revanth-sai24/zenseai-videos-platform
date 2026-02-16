import React from 'react';

const Slider = ({ value = [0], min = 0, max = 1, step = 0.01, onValueChange, className = '' }) => (
  <input
    type="range"
    min={min}
    max={max}
    step={step}
    value={value[0]}
    onChange={e => onValueChange([parseFloat(e.target.value)])}
    className={`w-full ${className}`}
  />
);

export { Slider };
export default Slider;
