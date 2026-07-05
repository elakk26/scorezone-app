import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { footballAPI } from '../services/api';
import toast from 'react-hot-toast';
import './Football.css';

function Football() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [liveOnly, setLiveOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(0); // 0 = today
  const [loading, setLoading] = useState(true);

  const getDateStr = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  };

  const getDateLabel = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    if (offset === 0) return 'Today';
    return {
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      date: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  };

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const dateStr = getDateStr(selectedDate);
      const res = await footballAPI.getByDate(dateStr);
      console.log('FOOTBALL RESPONSE:', res.data);
      setMatches(res.data?.response?.matches || []);
    } catch (error) {
      toast.error('Failed to fetch football data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  // Group matches by league
  const groupedMatches = {};
  matches
    .filter(m => !liveOnly || m.status?.started)
    .filter(m => {
      if (!search) return true;
      const home = m.home?.name?.toLowerCase() || '';
      const away = m.away?.name?.toLowerCase() || '';
      return home.includes(search.toLowerCase()) || away.includes(search.toLowerCase());
    })
    .forEach(match => {
      const league = match.tournament?.name || 'Other';
      if (!groupedMatches[league]) groupedMatches[league] = [];
      groupedMatches[league].push(match);
    });

  const dateOffsets = [-3, -2, -1, 0, 1, 2, 3];

  const getStatus = (match) => {
    if (match.status?.finished) return 'FT';
    if (match.status?.started) return match.status?.liveTime?.short || 'LIVE';
    if (match.status?.utcTime) {
      return new Date(match.status.utcTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return '-';
  };

  return (
    <div className="fb-container">
      <button className="back-btn" onClick={() => navigate('/')}>Back</button>

      <div className="fb-search-row">
        <input
          type="text"
          className="fb-search"
          placeholder="Search for matches"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="fb-live-toggle">
          <span>Live</span>
          <input type="checkbox" checked={liveOnly} onChange={() => setLiveOnly(!liveOnly)} />
        </label>
      </div>

      <div className="fb-date-tabs">
        {dateOffsets.map(offset => {
          const label = getDateLabel(offset);
          return (
            <div
              key={offset}
              className={selectedDate === offset ? 'fb-date-tab active' : 'fb-date-tab'}
              onClick={() => setSelectedDate(offset)}>
              {offset === 0 ? (
                <span className="fb-date-today">Today</span>
              ) : (
                <>
                  <span className="fb-date-day">{label.day}</span>
                  <span className="fb-date-num">{label.date}</span>
                  <span className="fb-date-month">{label.month}</span>
                </>
              )}
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="fb-loading">Loading...</div>
      ) : Object.keys(groupedMatches).length === 0 ? (
        <div className="fb-no-data">No matches found</div>
      ) : (
        Object.entries(groupedMatches).map(([league, leagueMatches]) => (
          <div key={league} className="fb-league-section">
            <div className="fb-league-header">{league}</div>
            {leagueMatches.map((match, i) => {
              const status = getStatus(match);
              const isLive = match.status?.started && !match.status?.finished;
              const showScore = match.status?.started || match.status?.finished;
              return (
                <div key={i} className="fb-match-row">
                  <div className={`fb-match-status ${isLive ? 'fb-status-live' : ''}`}>
                    {isLive && <span className="fb-live-dot"></span>}
                    {status}
                  </div>
                  <div className="fb-match-teams">
                    <div className="fb-team-row">
                      <div className="fb-team-info">
                        <img
                          className="fb-team-logo"
                          src={`https://images.fotmob.com/image_resources/logo/teamlogo/${match.home?.id}_xsmall.png`}
                          alt=""
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <span className="fb-team-name">{match.home?.name}</span>
                      </div>
                      {showScore && (
                        <span className={`fb-team-score ${match.home?.score > match.away?.score ? 'fb-winner' : ''}`}>
                          {match.home?.score ?? 0}
                        </span>
                      )}
                    </div>
                    <div className="fb-team-row">
                      <div className="fb-team-info">
                        <img
                          className="fb-team-logo"
                          src={`https://images.fotmob.com/image_resources/logo/teamlogo/${match.away?.id}_xsmall.png`}
                          alt=""
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <span className="fb-team-name">{match.away?.name}</span>
                      </div>
                      {showScore && (
                        <span className={`fb-team-score ${match.away?.score > match.home?.score ? 'fb-winner' : ''}`}>
                          {match.away?.score ?? 0}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}

export default Football;