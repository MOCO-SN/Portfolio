export default function LocationModal({ isOpen, onAllow, onDeny }) {
  return (
    <div id="locationModal" className={isOpen ? 'active' : ''}>
      <div id="locationBox">
        <h3>📍 Allow Location Access?</h3>
        <p>We’d like to save your location along with device info for analytics.</p>
        <button id="allowBtn" type="button" onClick={onAllow}>
          Allow
        </button>
        <button id="denyBtn" type="button" onClick={onDeny}>
          Deny
        </button>
      </div>
    </div>
  );
}
