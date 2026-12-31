import { Check, ChevronDown } from 'lucide-react';
import ReactSelect, { components } from 'react-select';

// A closed dropdown has no use for Escape, but the library would keep it from closing what is around it (Settings).
const passEscape = (e) => {
  if (e.key === 'Escape' && e.target.getAttribute('aria-expanded') !== 'true') e.stopPropagation();
};

const parts = {
  SelectContainer: (props) => (
    <components.SelectContainer {...props} innerProps={{ ...props.innerProps, onKeyDownCapture: passEscape }} />
  ),
  IndicatorSeparator: null,
  DropdownIndicator: () => <ChevronDown size="1.1em" className="select__arrow" />,
  Option: (props) => (
    <components.Option {...props}>
      <span>{props.children}</span>
      {props.isSelected && <Check size="1.1em" />}
    </components.Option>
  ),
};

// A dropdown. `options` is { value: text }, and `onChange` gets the new value.
// With a `name` and no `value` it keeps its own choice, for a form to read; the first option is chosen to begin with.
export default function Select({ label, options, value, onChange, disabled, name }) {
  const list = Object.entries(options).map(([value, label]) => ({ value, label }));
  const widest = Math.max(...list.map((o) => o.label.length));
  return (
    <ReactSelect
      unstyled
      className="select"
      classNamePrefix="select"
      styles={{ container: (css) => ({ ...css, '--widest': `${widest}ch` }) }}
      components={parts}
      aria-label={label}
      name={name}
      options={list}
      value={value === undefined ? undefined : (list.find((o) => o.value === String(value)) ?? null)}
      defaultValue={list[0]}
      onChange={(o) => onChange?.(o.value)}
      isDisabled={disabled}
      isSearchable={false}
      menuPlacement="auto"
    />
  );
}
