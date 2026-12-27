const MIN_MINUTES = 5;
const MAX_HOURS = 23;

type Props = {
  hours: number;
  minutes: number;
  onChange: (hours: number, minutes: number) => void;
};

function CampoTempo({
  value,
  options,
  onPick,
  label,
}: {
  value: number;
  options: number[];
  onPick: (n: number) => void;
  label: string;
}) {
  return (
    <label className="time-wheel-col">
      {label}
      <select value={value} onChange={e=>onPick(Number(e.target.value))}>
        {options.map(n=><option key={n} value={n}>{String(n).padStart(2,"0")}</option>)}
      </select>
    </label>
  );
}

export function durationToSeconds(hours: number, minutes: number) {
  return hours * 3600 + minutes * 60;
}

export function TimeDurationPicker({ hours, minutes, onChange }: Props) {
  const hourOpts = Array.from({ length: MAX_HOURS + 1 }, (_, i) => i);
  const minOpts =
    hours === 0
      ? Array.from({ length: 60 - MIN_MINUTES }, (_, i) => i + MIN_MINUTES)
      : Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className="time-wheels">
      <CampoTempo
        label="Horas"
        value={hours}
        options={hourOpts}
        onPick={(h) => {
          const m = h === 0 ? Math.max(MIN_MINUTES, minutes) : minutes;
          onChange(h, m);
        }}
      />
      <CampoTempo
        label="Minutos"
        value={minutes}
        options={minOpts}
        onPick={(m) => onChange(hours, m)}
      />
    </div>
  );
}
