import React, { useState, useEffect } from 'react';
import {
  Users,
  PlusCircle,
  Share2,
  Trophy,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  UserPlus,
  Sparkles,
  Search,
  Zap,
  Filter
} from 'lucide-react';
import { Game, Sport, Area, Venue, Court } from '../types';
import { fetchGames, createGame, joinGame, fetchVenues, fetchVenueDetails } from '../lib/api';
import { SkillBadge } from './SkillBadge';

interface FindPlayersSectionProps {
  sports: Sport[];
  areas: Area[];
  currentUserId: string;
  currentUserName: string;
}

export const FindPlayersSection: React.FC<FindPlayersSectionProps> = ({
  sports,
  areas,
  currentUserId,
  currentUserName,
}) => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('');
  const [copiedGameId, setCopiedGameId] = useState<string | null>(null);

  // Create Game Modal State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedVenueId, setSelectedVenueId] = useState<string>('');
  const [venueCourts, setVenueCourts] = useState<Court[]>([]);
  const [selectedCourtId, setSelectedCourtId] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];
  const [gameDate, setGameDate] = useState<string>(todayStr);
  const [gameTime, setGameTime] = useState<string>('07:00 PM - 08:00 PM');
  const [costPerPlayer, setCostPerPlayer] = useState<number>(120);
  const [totalPlayersNeeded, setTotalPlayersNeeded] = useState<number>(4);
  const [skillLevel, setSkillLevel] = useState<string>('Intermediate');
  const [notes, setNotes] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);

  useEffect(() => {
    loadGames();
    loadVenuesList();
  }, [selectedSportFilter]);

  const loadGames = async () => {
    setLoading(true);
    try {
      const data = await fetchGames(selectedSportFilter || undefined);
      if (data.games) {
        setGames(data.games);
      }
    } catch (err) {
      console.error('Error loading games:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadVenuesList = async () => {
    try {
      const data = await fetchVenues();
      if (data.venues) {
        setVenues(data.venues);
        if (data.venues.length > 0) {
          setSelectedVenueId(data.venues[0].id);
          loadCourtsForVenue(data.venues[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading venues list:', err);
    }
  };

  const loadCourtsForVenue = async (vId: string) => {
    try {
      const data = await fetchVenueDetails(vId);
      if (data.courts && data.courts.length) {
        setVenueCourts(data.courts);
        setSelectedCourtId(data.courts[0].id);
      }
    } catch (err) {
      console.error('Error loading courts:', err);
    }
  };

  const handleVenueChange = (vId: string) => {
    setSelectedVenueId(vId);
    loadCourtsForVenue(vId);
  };

  const handleJoinGame = async (gameId: string) => {
    try {
      const res = await joinGame(gameId, currentUserId, currentUserName, 'Intermediate');
      if (res.success && res.game) {
        setGames(games.map(g => g.id === gameId ? res.game : g));
        alert('You have joined the game successfully! Coordinate with the host in Patna.');
      } else {
        alert(res.error || 'Failed to join game');
      }
    } catch (err) {
      console.error('Error joining game:', err);
    }
  };

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await createGame({
        hostUserId: currentUserId,
        hostName: currentUserName,
        hostPhone: '+91 98765 43210',
        venueId: selectedVenueId,
        courtId: selectedCourtId,
        date: gameDate,
        time: gameTime,
        costPerPlayer,
        totalPlayersNeeded,
        skillLevelRequired: skillLevel,
        notes,
      });

      if (res.success && res.game) {
        setGames([res.game, ...games]);
        setShowCreateModal(false);
        setNotes('');
        alert('Game created! Share the link with Patna players.');
      }
    } catch (err) {
      console.error('Error creating game:', err);
    } finally {
      setCreating(false);
    }
  };

  const copyShareLink = (game: Game) => {
    const url = `${window.location.origin}?game=${game.shareCode}`;
    navigator.clipboard.writeText(url);
    setCopiedGameId(game.id);
    setTimeout(() => setCopiedGameId(null), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Feature Header */}
      <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl text-white">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span>Community Matchmaking in Patna</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
            Find Players & Join Games
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Short of players for a game? Create an open listing or join ongoing games at Patna sports courts. Split venue fees and meet local sports enthusiasts.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-indigo-900/40 active:scale-95 transition shrink-0"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Host a Game</span>
        </button>
      </div>

      {/* Sport Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
          <Filter className="w-4 h-4 text-indigo-600" />
          <span>Filter Games by Sport:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSportFilter('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              selectedSportFilter === ''
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Sports
          </button>
          {sports.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSportFilter(s.id === selectedSportFilter ? '' : s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedSportFilter === s.id
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Games List */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 text-xs">
          Searching open games in Patna...
        </div>
      ) : games.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-xs">
          <Users className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No Open Games Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Be the first to host a game! Create a game listing and invite local players in Patna.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create First Game</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {games.map((game) => {
            const isJoined = game.participants.some((p) => p.userId === currentUserId);
            const slotsLeft = game.totalPlayersNeeded - game.participants.length;

            return (
              <div
                key={game.id}
                className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 hover:border-slate-300 transition shadow-xs hover:shadow-md flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Game Top Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-full text-xs border border-indigo-200">
                        {game.sportName}
                      </span>
                      <SkillBadge level={game.skillLevelRequired} size="xs" />
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-indigo-600">₹{game.costPerPlayer}</span>
                      <span className="text-[10px] text-slate-400 block">/ player</span>
                    </div>
                  </div>

                  {/* Venue & Time */}
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg font-display">{game.venueName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{game.areaName}, Patna • {game.courtName}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>{game.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <span>{game.time}</span>
                    </div>
                  </div>

                  {/* Notes */}
                  {game.notes && (
                    <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      "{game.notes}"
                    </p>
                  )}

                  {/* Joined Participants */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span className="text-slate-500">Joined Players ({game.participants.length}/{game.totalPlayersNeeded})</span>
                      <span className="text-indigo-600 font-bold">
                        {slotsLeft > 0 ? `${slotsLeft} slot${slotsLeft > 1 ? 's' : ''} left` : 'Full'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {game.participants.map((p, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-100 border border-slate-200 text-slate-800 text-[11px] px-2.5 py-1 rounded-xl font-medium flex items-center gap-1"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                          <span>{p.userName}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => copyShareLink(game)}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition text-xs flex items-center gap-1.5 font-semibold border border-slate-200"
                  >
                    <Share2 className="w-4 h-4 text-indigo-600" />
                    <span>{copiedGameId === game.id ? 'Copied Link!' : 'Share Game'}</span>
                  </button>

                  {isJoined ? (
                    <span className="bg-indigo-50 text-indigo-700 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 border border-indigo-200">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>You Joined</span>
                    </span>
                  ) : slotsLeft > 0 ? (
                    <button
                      onClick={() => handleJoinGame(game.id)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition shadow-md shadow-indigo-100"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Join Game (₹{game.costPerPlayer})</span>
                    </button>
                  ) : (
                    <span className="bg-slate-100 text-slate-400 font-bold px-4 py-2 rounded-xl text-xs border border-slate-200">
                      Game Full
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE GAME MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-display">Host an Open Game in Patna</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGame} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Select Venue</label>
                <select
                  value={selectedVenueId}
                  onChange={(e) => handleVenueChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:outline-none"
                >
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>{v.name} ({v.areaName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Select Court</label>
                <select
                  value={selectedCourtId}
                  onChange={(e) => setSelectedCourtId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:outline-none"
                >
                  {venueCourts.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} - {c.sportName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Date</label>
                  <input
                    type="date"
                    required
                    value={gameDate}
                    onChange={(e) => setGameDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Time Slot</label>
                  <input
                    type="text"
                    required
                    value={gameTime}
                    onChange={(e) => setGameTime(e.target.value)}
                    placeholder="07:00 PM - 08:00 PM"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Cost/Player (₹)</label>
                  <input
                    type="number"
                    required
                    value={costPerPlayer}
                    onChange={(e) => setCostPerPlayer(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Total Players</label>
                  <input
                    type="number"
                    required
                    value={totalPlayersNeeded}
                    onChange={(e) => setTotalPlayersNeeded(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-500 font-bold uppercase text-[10px]">Skill Level</label>
                    {skillLevel !== 'Any Level' && <SkillBadge level={skillLevel} size="xs" />}
                  </div>
                  <select
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-extrabold focus:outline-none"
                  >
                    <option value="Any Level">All Skill Levels Welcome</option>
                    <option value="Beginner">Beginner (Level 1)</option>
                    <option value="Intermediate">Intermediate (Level 2)</option>
                    <option value="Advanced">Advanced (Level 3)</option>
                    <option value="Pro">Professional (Level 4)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1 uppercase text-[10px]">Game Notes / Rules</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Shuttles provided, bring non-marking shoes..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-2xl text-xs transition shadow-md shadow-indigo-100"
              >
                {creating ? 'Publishing Game...' : 'Publish Game to Patna Community'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
