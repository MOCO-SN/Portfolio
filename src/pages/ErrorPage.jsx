import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/error.css';

const STAR_1_COUNT = 30;
const STAR_2_COUNT = 30;
const BIRD_COUNT = 6;

export default function ErrorPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Error || Page';
  }, []);

  return (
    <div className="error-page">
      <div className="container container-star">
        {Array.from({ length: STAR_1_COUNT }).map((_, i) => (
          <div className="star-1" key={`s1-${i}`} />
        ))}
        {Array.from({ length: STAR_2_COUNT }).map((_, i) => (
          <div className="star-2" key={`s2-${i}`} />
        ))}
      </div>

      <div className="container container-bird">
        {Array.from({ length: BIRD_COUNT }).map((_, i) => (
          <div className="bird bird-anim" key={`bird-${i}`}>
            <div className="bird-container">
              <div className="wing wing-left">
                <div className="wing-left-top" />
              </div>
              <div className="wing wing-right">
                <div className="wing-right-top" />
              </div>
            </div>
          </div>
        ))}

        <div className="container-title">
          <div className="title">
            <div className="number">4</div>
            <div className="moon">
              <div className="face">
                <div className="mouth" />
                <div className="eyes">
                  <div className="eye-left" />
                  <div className="eye-right" />
                </div>
              </div>
            </div>
            <div className="number">4</div>
          </div>
          <div className="subtitle">Oops. Page cannot be found .</div>
          <button type="button" onClick={() => navigate('/')}>
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}
