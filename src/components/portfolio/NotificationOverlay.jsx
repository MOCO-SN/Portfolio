export default function NotificationOverlay({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="overlays" id="overlays" style={{ display: 'block' }}>
      <div className="alert-box">
        <h3 className="h3">Notifications !</h3>
        <hr />
        <p>
          This website is Made By <b>Sachin.</b>
          <br />
          It contain info. about me.
          <br />
          UI Version V9.0 (beta)<br />
          Updated on 13-12-2026
        </p>
        <hr />
        <button className="btnok" id="okBtn" type="button" onClick={onClose}>
          OK
        </button>
        <button
          className="btnupdate"
          id="updateBtn"
          type="button"
          onClick={() => {
            window.location.href = 'https://www.instagram.com/_sachin_2006_01/';
          }}
        >
          Contact
        </button>
      </div>
    </div>
  );
}
