type XpStatusBarProps = {
  left: string;
  right: string;
};

export function XpStatusBar({ left, right }: XpStatusBarProps) {
  return (
    <div className="xp-window">
      <div className="xp-status-bar">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}
