import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cricketAPI } from '../services/api';
import toast from 'react-hot-toast';
import './Cricket.css';

function Cricket() {
  const navigate = useNavigate();
  const [allMatches, setAllMatches] = useState([]);
  const [liveOnly, setLiveOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(0); // 0 = today
  const [loading, setLoading] = useState(true);

  // Extract from live/recent response (typeMatches structure)
  const extractMatches = (data) => {
    const matches = [];
    if (!data?.typeMatches) return matches;
    data.typeMatches.forEach(type => {
      type.seriesAdWrapper?.forEach(wrapper => {
        const seriesName = wrapper.seriesMatches?.seriesName || '';
        wrapper.seriesMatches?.matches?.forEach(match => {
          matches.push({
            matchInfo: match.matchInfo,
            matchScore: match.matchScore,
            seriesName,
          });
        });
      });
    });
    return matches;
  };

  // Extract from schedule response (different structure)
  const extractScheduleMatches = (data) => {
    const matches = [];
    const schedules = data?.response?.schedules || data?.schedules || [];
    schedules.forEach(daySchedule => {
      daySchedule.scheduleAdWrapper?.matchScheduleList?.forEach(series => {
        series.matchInfo?.forEach(info => {
          matches.push({
            matchInfo: info,
            matchScore: null,
            seriesName: series.seriesName || '',
          });
        });
      });
    });
    return matches;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [live, recent, schedule] = await Promise.all([
        cricketAPI.getLive(),
        cricketAPI.getRecent(),
        cricketAPI.getSchedule(),
      ]);
      console.log('CRICKET LIVE:', live.data);
      console.log('CRICKET RECENT:', recent.data);
      console.log('CRICKET SCHEDULE:', schedule.data);

      const liveM = extractMatches(live.data).map(m => ({ ...m, isLiveFeed: true }));
      const recentM = extractMatches(recent.data);
      const scheduleM = extractScheduleMatches(schedule.data);

      // Combine and dedupe by matchId
      const combined = [...liveM, ...recentM, ...scheduleM];
      const seen = new Set();
      const deduped = [];
      combined.forEach(m => {
        const id = m.matchInfo?.matchId;
        if (id && !seen.has(id)) {
          seen.add(id);
          deduped.push(m);
        }
      });

      setAllMatches(deduped);
    } catch (error) {
      toast.error('Failed to fetch cricket data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
     const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

const isSameDateAsOffset = (timestamp, offset) => {
    if (!timestamp) return false;

    const toIST = (d) => {
      const utc = d.getTime() + d.getTimezoneOffset() * 60000;
      return new Date(utc + 5.5 * 3600000);
    };

    const matchDate = new Date(parseInt(timestamp));
    const m = toIST(matchDate);

    // Get "now" in IST FIRST, then add the offset — this was the bug
    const t = toIST(new Date());
    t.setDate(t.getDate() + offset);

    return m.getFullYear() === t.getFullYear() &&
           m.getMonth() === t.getMonth() &&
           m.getDate() === t.getDate();
  };

  const flagUrl = (imageId) =>
    `https://static.cricbuzz.com/a/img/v1/i1/c${imageId}/i.jpg?p=de`;

const dateFiltered = allMatches.filter(m => {
    const state = (m.matchInfo?.state || '').toLowerCase();
    if (selectedDate === 0 && state === 'in progress') return true;
    if (selectedDate > 0 && state === 'complete') return false;
    return isSameDateAsOffset(m.matchInfo?.startDate, selectedDate);
  });
  // Apply live + search filters
  const filtered = dateFiltered
    .filter(m => !liveOnly || m.matchInfo?.state === 'In Progress')
    .filter(m => {
      if (!search) return true;
      const t1 = m.matchInfo?.team1?.teamName?.toLowerCase() || '';
      const t2 = m.matchInfo?.team2?.teamName?.toLowerCase() || '';
      const series = m.seriesName?.toLowerCase() || '';
      const q = search.toLowerCase();
      return t1.includes(q) || t2.includes(q) || series.includes(q);
    });

  // Group by series
  const grouped = {};
  filtered.forEach(match => {
    const series = match.seriesName || 'Other';
    if (!grouped[series]) grouped[series] = [];
    grouped[series].push(match);
  });

  const dateOffsets = [-3, -2, -1, 0, 1, 2, 3];

  const renderMatch = (match, index) => {
    const info = match.matchInfo;
    const t1 = match.matchScore?.team1Score?.inngs1;
    const t2 = match.matchScore?.team2Score?.inngs1;
    const isLive = info?.state === 'In Progress';

    return (
      <div key={index} className="ck-match-row">
        <div className={`ck-match-format fmt-${info?.matchFormat?.toLowerCase()}`}>
          {info?.matchFormat}
        </div>
        <div className="ck-match-teams">
          <div className="ck-team-row">
            <div className="ck-team-info">
              <img
                className="ck-team-flag"
                src={flagUrl(info?.team1?.imageId)}
                alt=""
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <span className="ck-team-name">{info?.team1?.teamName}</span>
            </div>
            {t1 && <span className="ck-team-score">{t1.runs}/{t1.wickets} <small>({t1.overs})</small></span>}
          </div>
          <div className="ck-team-row">
            <div className="ck-team-info">
              <img
                className="ck-team-flag"
                src={flagUrl(info?.team2?.imageId)}
                alt=""
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <span className="ck-team-name">{info?.team2?.teamName}</span>
            </div>
            {t2 && <span className="ck-team-score">{t2.runs}/{t2.wickets} <small>({t2.overs})</small></span>}
          </div>
          <div className="ck-match-status">
            {isLive && <span className="ck-live-dot"></span>}
            {info?.status || (isLive ? 'Live' : 'Match yet to begin')}
          </div>
          <div className="ck-match-meta">
            <span>{info?.matchDesc}</span>
            {info?.venueInfo?.ground && (
              <span> • {info.venueInfo.ground}, {info.venueInfo.city}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="ck-container">
      <button className="back-btn" onClick={() => navigate('/')}>Back</button>

      <div className="ck-search-row">
        <input
          type="text"
          className="ck-search"
          placeholder="Search teams or series"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="ck-live-toggle">
          <span>Live</span>
          <input type="checkbox" checked={liveOnly} onChange={() => setLiveOnly(!liveOnly)} />
        </label>
      </div>

      <div className="ck-date-tabs">
        {dateOffsets.map(offset => {
          const label = getDateLabel(offset);
          return (
            <div
              key={offset}
              className={selectedDate === offset ? 'ck-date-tab active' : 'ck-date-tab'}
              onClick={() => setSelectedDate(offset)}>
              {offset === 0 ? (
                <span className="ck-date-today">Today</span>
              ) : (
                <>
                  <span className="ck-date-day">{label.day}</span>
                  <span className="ck-date-num">{label.date}</span>
                  <span className="ck-date-month">{label.month}</span>
                </>
              )}
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="ck-loading">Loading...</div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="ck-no-data">No matches found</div>
      ) : (
        Object.entries(grouped).map(([series, seriesMatches]) => (
          <div key={series} className="ck-series-section">
            <div className="ck-series-header">{series}</div>
            {seriesMatches.map((match, i) => renderMatch(match, i))}
          </div>
        ))
      )}
    </div>
  );
}

export default Cricket;