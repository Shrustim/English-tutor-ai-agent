export default function LevelPicker({ value, onChange }) {
  return (
    <div className="levelPicker">
      <label className="label">Level</label>
      <select
        className="select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="User level"
      >
        <option value="beginner">Beginner</option>
        <option value="intermediate">Intermediate</option>
        <option value="advanced">Advanced</option>
      </select>
    </div>
  );
}