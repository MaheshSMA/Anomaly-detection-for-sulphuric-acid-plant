export default function StatusBadge({ severity }) {

  const getStyles = (severity) => {
    switch (severity) {
      case 'critical':
        return 'status-badge status-critical';
      case 'warning':
        return 'status-badge status-warning';
      default:
        return 'status-badge status-normal';
    }
  };

  const getIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return '🔴';
      case 'warning':
        return '🟡';
      default:
        return '🟢';
    }
  };

  return (

    <div className={getStyles(severity)}>

      {getIcon(severity)} {severity.toUpperCase()}

    </div>
  );
}