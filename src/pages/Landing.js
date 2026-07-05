import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1 className="landing-title">ScoreZone</h1>
        <p className="landing-subtitle">Live scores, anytime, anywhere</p>

        <div className="sport-cards">
          <div className="sport-card" onClick={() => navigate('/cricket')}>
            <div className="sport-icon"></div>
            <h2>Cricket</h2>
            <p>Live scores, results & schedules</p>
          </div>

          <div className="sport-card" onClick={() => navigate('/football')}>
            <div className="sport-icon"></div>
            <h2>Football</h2>
            <p>Live matches, results & fixtures</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Landing;