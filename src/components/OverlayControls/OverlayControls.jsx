import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePremium } from '../../hooks/usePremium';
import { useNavigate } from 'react-router-dom';
import supabase from '../../config/supabaseClient';
import { getAllSlots } from '../../utils/slotUtils';
import BonusHuntWidget from './widgets/BonusHuntWidget/BonusHuntWidget';
import SessionStatsWidget from './widgets/SessionStatsWidget/SessionStatsWidget';
import RecentWinsWidget from './widgets/RecentWinsWidget/RecentWinsWidget';
import TournamentsWidget from './widgets/TournamentsWidget/TournamentsWidget';
import CoinFlipWidget from './widgets/CoinFlipWidget/CoinFlipWidget';
import SlotmachineWidget from './widgets/SlotmachineWidget/SlotmachineWidget';
import RandomSlotPickerWidget from './widgets/RandomSlotPickerWidget/RandomSlotPickerWidget';
import WheelOfNamesWidget from './widgets/WheelOfNamesWidget/WheelOfNamesWidget';
import NavbarWidget from './widgets/NavbarWidget/NavbarWidget';
import CustomizationWidget from './widgets/CustomizationWidget/CustomizationWidget';
import './OverlayControls.css';

export default function OverlayControls() {
  const { user } = useAuth();
  const { isPremium, loading: premiumLoading } = usePremium();
  const navigate = useNavigate();
  
  const [overlay, setOverlay] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [slots, setSlots] = useState([]);
  const [activeTab, setActiveTab] = useState('widgets');

  const overlayUrl = overlay ? `${window.location.origin}/premium/overlay?id=${overlay.public_id}` : '';

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (!premiumLoading && !isPremium) {
      setLoading(false);
      return;
    }

    if (isPremium) {
      loadOverlay();
    }
  }, [user, isPremium, premiumLoading, navigate]);

  const loadOverlay = async () => {
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch('/api/overlay/get', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 404) {
        // No overlay exists yet
        setOverlay(null);
      } else if (response.ok) {
        const data = await response.json();
        setOverlay(data);
      } else {
        console.error('Failed to load overlay');
      }
    } catch (error) {
      console.error('Error loading overlay:', error);
    } finally {
      setLoading(false);
    }
  };

  const createOverlay = async () => {
    setSaving(true);

    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch('/api/overlay/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOverlay(data);
      } else {
        console.error('Failed to create overlay');
      }
    } catch (error) {
      console.error('Error creating overlay:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch('/api/overlay/update', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ settings: newSettings })
      });

      if (response.ok) {
        const data = await response.json();
        setOverlay(data);
      }
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  useEffect(() => {
    const loadSlots = async () => {
      console.log('Loading slots from database...');
      try {
        const data = await getAllSlots();
        console.log('Slots loaded successfully:', data?.length, 'slots');
        console.log('First few slots:', data?.slice(0, 3));
        setSlots(data || []);
      } catch (error) {
        console.error('Error loading slots:', error);
        setSlots([]);
      }
    };
    loadSlots();
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading || premiumLoading) {
    return (
      <div className="overlay-controls-page">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="overlay-controls-page">
        <div className="premium-required">
          <h1>🔒 Premium Access Required</h1>
          <p>The overlay system is only available for premium members.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-controls-page">
      <div className="overlay-controls-container">
        <header className="controls-header">
          <h1>🎨 Overlay Controls</h1>
          <p>Manage your stream overlay settings and widgets</p>
        </header>

        {!overlay ? (
          <div className="no-overlay">
            <div className="no-overlay-content">
              <h2>Create Your Overlay</h2>
              <p>You haven't created an overlay yet. Click below to get started!</p>
              <button 
                className="create-btn" 
                onClick={createOverlay}
                disabled={saving}
              >
                {saving ? 'Creating...' : '✨ Create Overlay'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overlay-url-section">
              <h2>📺 OBS Browser Source URL</h2>
              <div className="url-box">
                <input 
                  type="text" 
                  value={overlayUrl} 
                  readOnly 
                  className="url-input"
                />
                <button 
                  className="copy-btn" 
                  onClick={copyToClipboard}
                >
                  {copied ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>
              <p className="url-instructions">
                Copy this URL and add it as a Browser Source in OBS
              </p>
            </div>

            <div className="settings-section">
              {/* Tab Navigation */}
              <div className="tab-navigation">
                <button 
                  className={`tab-button ${activeTab === 'widgets' ? 'active' : ''}`}
                  onClick={() => setActiveTab('widgets')}
                >
                  <span className="tab-icon">⚙️</span>
                  Widget Settings
                </button>
                <button 
                  className={`tab-button ${activeTab === 'positioning' ? 'active' : ''}`}
                  onClick={() => setActiveTab('positioning')}
                >
                  <span className="tab-icon">🎯</span>
                  Positioning
                </button>
                <button 
                  className={`tab-button ${activeTab === 'styles' ? 'active' : ''}`}
                  onClick={() => setActiveTab('styles')}
                >
                  <span className="tab-icon">🎨</span>
                  Styles
                </button>
              </div>

              {/* Widget Settings Tab */}
              {activeTab === 'widgets' && (
                <div className="tab-content">
                  <div className="widget-controls">
                    <BonusHuntWidget overlay={overlay} updateSettings={updateSettings} slots={slots} />
                    <SessionStatsWidget overlay={overlay} updateSettings={updateSettings} />
                    <RecentWinsWidget overlay={overlay} updateSettings={updateSettings} />
                    <TournamentsWidget overlay={overlay} updateSettings={updateSettings} />
                    <CoinFlipWidget overlay={overlay} updateSettings={updateSettings} />
                    <SlotmachineWidget overlay={overlay} updateSettings={updateSettings} />
                    <RandomSlotPickerWidget overlay={overlay} updateSettings={updateSettings} />
                    <WheelOfNamesWidget overlay={overlay} updateSettings={updateSettings} />
                    <NavbarWidget overlay={overlay} updateSettings={updateSettings} />
                    <CustomizationWidget overlay={overlay} updateSettings={updateSettings} />
                  </div>
                </div>
              )}

              {/* Positioning Tab */}
              {activeTab === 'positioning' && (
                <div className="tab-content">
                  <div className="positioning-grid">
                    {/* Bonus Hunt Positioning */}
                    <div className="position-widget-card">
                      <h3>🎯 Bonus Hunt Tracker</h3>
                      <div className="position-inputs">
                        <div className="position-grid-and-vertical">
                          <div className="position-control-area"
                            onMouseDown={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const handleDrag = (moveEvent) => {
                                const x = Math.max(0, Math.min(2100, (moveEvent.clientX - rect.left) * (2100 / rect.width)));
                                const y = Math.max(0, Math.min(800, (moveEvent.clientY - rect.top) * (800 / rect.height)));
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    bonusHunt: {
                                      ...overlay.settings.widgets.bonusHunt,
                                      position: { x: Math.round(x), y: Math.round(y) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              };
                              const handleMouseUp = () => {
                                window.removeEventListener('mousemove', handleDrag);
                                window.removeEventListener('mouseup', handleMouseUp);
                              };
                              window.addEventListener('mousemove', handleDrag);
                              window.addEventListener('mouseup', handleMouseUp);
                              handleDrag(e);
                            }}
                          >
                            <div className="position-dot"
                              style={{
                                left: `${(Math.min(overlay.settings.widgets?.bonusHunt?.position?.x || 50, 2100) / 2100) * 100}%`,
                                top: `${(Math.min(overlay.settings.widgets?.bonusHunt?.position?.y || 50, 800) / 800) * 100}%`
                              }}
                            />
                          </div>
                          <div className="position-input-group vertical">
                            <label>↕ Vertical</label>
                            <input type="range" value={overlay.settings.widgets?.bonusHunt?.position?.y || 50}
                              onChange={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    bonusHunt: {
                                      ...overlay.settings.widgets.bonusHunt,
                                      position: { ...overlay.settings.widgets?.bonusHunt?.position, y: Number(e.target.value) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                            <input type="number" className="slider-value-input" key={overlay.settings.widgets?.bonusHunt?.position?.y || 50} defaultValue={overlay.settings.widgets?.bonusHunt?.position?.y || 50}
                              onBlur={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    bonusHunt: {
                                      ...overlay.settings.widgets.bonusHunt,
                                      position: { ...overlay.settings.widgets?.bonusHunt?.position, y: Math.max(0, Math.min(800, Number(e.target.value))) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                          </div>
                        </div>
                        <div className="position-input-group horizontal">
                          <label>↔ Horizontal</label>
                          <input type="range" value={overlay.settings.widgets?.bonusHunt?.position?.x || 50}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  bonusHunt: {
                                    ...overlay.settings.widgets.bonusHunt,
                                    position: { ...overlay.settings.widgets?.bonusHunt?.position, x: Number(e.target.value) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                          <input type="number" className="slider-value-input" key={overlay.settings.widgets?.bonusHunt?.position?.x || 50} defaultValue={overlay.settings.widgets?.bonusHunt?.position?.x || 50}
                            onBlur={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  bonusHunt: {
                                    ...overlay.settings.widgets.bonusHunt,
                                    position: { ...overlay.settings.widgets?.bonusHunt?.position, x: Math.max(0, Math.min(2100, Number(e.target.value))) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                        </div>
                      </div>
                    </div>

                    {/* Session Stats Positioning */}
                    <div className="position-widget-card">
                      <h3>📊 Session Stats</h3>
                      <div className="position-inputs">
                        <div className="position-grid-and-vertical">
                          <div className="position-control-area"
                            onMouseDown={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const handleDrag = (moveEvent) => {
                                const x = Math.max(0, Math.min(2100, (moveEvent.clientX - rect.left) * (2100 / rect.width)));
                                const y = Math.max(0, Math.min(800, (moveEvent.clientY - rect.top) * (800 / rect.height)));
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    sessionStats: {
                                      ...overlay.settings.widgets.sessionStats,
                                      position: { x: Math.round(x), y: Math.round(y) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              };
                              const handleMouseUp = () => {
                                window.removeEventListener('mousemove', handleDrag);
                                window.removeEventListener('mouseup', handleMouseUp);
                              };
                              window.addEventListener('mousemove', handleDrag);
                              window.addEventListener('mouseup', handleMouseUp);
                              handleDrag(e);
                            }}
                          >
                            <div className="position-dot"
                              style={{
                                left: `${(Math.min(overlay.settings.widgets?.sessionStats?.position?.x || 50, 2100) / 2100) * 100}%`,
                                top: `${(Math.min(overlay.settings.widgets?.sessionStats?.position?.y || 200, 800) / 800) * 100}%`
                              }}
                            />
                          </div>
                          <div className="position-input-group vertical">
                            <label>↕ Vertical</label>
                            <input type="range" value={overlay.settings.widgets?.sessionStats?.position?.y || 200}
                              onChange={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    sessionStats: {
                                      ...overlay.settings.widgets.sessionStats,
                                      position: { ...overlay.settings.widgets?.sessionStats?.position, y: Number(e.target.value) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                            <input type="number" className="slider-value-input" key={overlay.settings.widgets?.sessionStats?.position?.y || 200} defaultValue={overlay.settings.widgets?.sessionStats?.position?.y || 200}
                              onBlur={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    sessionStats: {
                                      ...overlay.settings.widgets.sessionStats,
                                      position: { ...overlay.settings.widgets?.sessionStats?.position, y: Math.max(0, Math.min(800, Number(e.target.value))) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                          </div>
                        </div>
                        <div className="position-input-group horizontal">
                          <label>↔ Horizontal</label>
                          <input type="range" value={overlay.settings.widgets?.sessionStats?.position?.x || 50}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  sessionStats: {
                                    ...overlay.settings.widgets.sessionStats,
                                    position: { ...overlay.settings.widgets?.sessionStats?.position, x: Number(e.target.value) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                          <input type="number" className="slider-value-input" key={overlay.settings.widgets?.sessionStats?.position?.x || 50} defaultValue={overlay.settings.widgets?.sessionStats?.position?.x || 50}
                            onBlur={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  sessionStats: {
                                    ...overlay.settings.widgets.sessionStats,
                                    position: { ...overlay.settings.widgets?.sessionStats?.position, x: Math.max(0, Math.min(2100, Number(e.target.value))) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                        </div>
                      </div>
                    </div>

                    {/* Tournaments Positioning */}
                    <div className="position-widget-card">
                      <h3>🏆 Tournaments Bracket</h3>
                      <div className="position-inputs">
                        <div className="position-grid-and-vertical">
                          <div className="position-control-area"
                            onMouseDown={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const handleDrag = (moveEvent) => {
                                const x = Math.max(0, Math.min(2100, (moveEvent.clientX - rect.left) * (2100 / rect.width)));
                                const y = Math.max(0, Math.min(800, (moveEvent.clientY - rect.top) * (800 / rect.height)));
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    tournaments: {
                                      ...overlay.settings.widgets.tournaments,
                                      position: { x: Math.round(x), y: Math.round(y) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              };
                              const handleMouseUp = () => {
                                window.removeEventListener('mousemove', handleDrag);
                                window.removeEventListener('mouseup', handleMouseUp);
                              };
                              window.addEventListener('mousemove', handleDrag);
                              window.addEventListener('mouseup', handleMouseUp);
                              handleDrag(e);
                            }}
                          >
                            <div className="position-dot"
                              style={{
                                left: `${(Math.min(overlay.settings.widgets?.tournaments?.position?.x || 10, 2100) / 2100) * 100}%`,
                                top: `${(Math.min(overlay.settings.widgets?.tournaments?.position?.y || 700, 800) / 800) * 100}%`
                              }}
                            />
                          </div>
                          <div className="position-input-group vertical">
                            <label>↕ Vertical</label>
                            <input type="range" value={overlay.settings.widgets?.tournaments?.position?.y || 700}
                              onChange={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    tournaments: {
                                      ...overlay.settings.widgets.tournaments,
                                      position: { ...overlay.settings.widgets?.tournaments?.position, y: Number(e.target.value) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                            <input type="number" className="slider-value-input" key={overlay.settings.widgets?.tournaments?.position?.y || 700} defaultValue={overlay.settings.widgets?.tournaments?.position?.y || 700}
                              onBlur={(e) => {
                                const newSettings = {
                                  ...overlay.settings,
                                  widgets: {
                                    ...overlay.settings.widgets,
                                    tournaments: {
                                      ...overlay.settings.widgets.tournaments,
                                      position: { ...overlay.settings.widgets?.tournaments?.position, y: Math.max(0, Math.min(800, Number(e.target.value))) }
                                    }
                                  }
                                };
                                updateSettings(newSettings);
                              }}
                              min="0" max="800" />
                          </div>
                        </div>
                        <div className="position-input-group horizontal">
                          <label>↔ Horizontal</label>
                          <input type="range" value={overlay.settings.widgets?.tournaments?.position?.x || 10}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  tournaments: {
                                    ...overlay.settings.widgets.tournaments,
                                    position: { ...overlay.settings.widgets?.tournaments?.position, x: Number(e.target.value) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                          <input type="number" className="slider-value-input" key={overlay.settings.widgets?.tournaments?.position?.x || 10} defaultValue={overlay.settings.widgets?.tournaments?.position?.x || 10}
                            onBlur={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgets: {
                                  ...overlay.settings.widgets,
                                  tournaments: {
                                    ...overlay.settings.widgets.tournaments,
                                    position: { ...overlay.settings.widgets?.tournaments?.position, x: Math.max(0, Math.min(2100, Number(e.target.value))) }
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                            min="0" max="2100" />
                        </div>
                      </div>
                    </div>

                    {/* Add more widgets as needed */}
                  </div>
                </div>
              )}

              {/* Styles Tab */}
              {activeTab === 'styles' && (
                <div className="tab-content">
                  <div className="styles-content">
                    {/* Global Theme Settings */}
                    <div className="style-section">
                      <h3>🌍 Global Theme</h3>
                      <p className="section-description">Apply colors across all widgets</p>
                      <div className="theme-controls">
                        <div className="color-picker">
                          <label>Primary Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.theme?.primaryColor ?? '#d4af37'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                theme: {
                                  ...overlay.settings.theme,
                                  primaryColor: e.target.value
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Widget Style Presets */}
                    <div className="style-section">
                      <h3>🎯 Bonus Hunt Tracker</h3>
                      <p className="section-description">Customize bonus hunt colors and appearance</p>
                      <div className="widget-style-grid">
                        <div className="color-picker">
                          <label>Background Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.bonusHunt?.backgroundColor ?? '#0f172a'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  bonusHunt: {
                                    ...overlay.settings.widgetStyles?.bonusHunt,
                                    backgroundColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Accent Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.bonusHunt?.accentColor ?? '#3b82f6'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  bonusHunt: {
                                    ...overlay.settings.widgetStyles?.bonusHunt,
                                    accentColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Border Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.bonusHunt?.borderColor ?? '#3b82f6'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  bonusHunt: {
                                    ...overlay.settings.widgetStyles?.bonusHunt,
                                    borderColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="style-section">
                      <h3>📊 Session Stats</h3>
                      <p className="section-description">Customize session stats appearance</p>
                      <div className="widget-style-grid">
                        <div className="color-picker">
                          <label>Background Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.sessionStats?.backgroundColor ?? '#1a1d23'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  sessionStats: {
                                    ...overlay.settings.widgetStyles?.sessionStats,
                                    backgroundColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Text Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.sessionStats?.textColor ?? '#ffffff'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  sessionStats: {
                                    ...overlay.settings.widgetStyles?.sessionStats,
                                    textColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Highlight Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.sessionStats?.highlightColor ?? '#d4af37'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  sessionStats: {
                                    ...overlay.settings.widgetStyles?.sessionStats,
                                    highlightColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="style-section">
                      <h3>🎁 Recent Wins</h3>
                      <p className="section-description">Customize recent wins widget colors</p>
                      <div className="widget-style-grid">
                        <div className="color-picker">
                          <label>Background Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.recentWins?.backgroundColor ?? '#1a1d23'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  recentWins: {
                                    ...overlay.settings.widgetStyles?.recentWins,
                                    backgroundColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Win Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.recentWins?.winColor ?? '#4ade80'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  recentWins: {
                                    ...overlay.settings.widgetStyles?.recentWins,
                                    winColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                        <div className="color-picker">
                          <label>Border Color</label>
                          <input 
                            type="color" 
                            value={overlay.settings.widgetStyles?.recentWins?.borderColor ?? '#d4af37'}
                            onChange={(e) => {
                              const newSettings = {
                                ...overlay.settings,
                                widgetStyles: {
                                  ...overlay.settings.widgetStyles,
                                  recentWins: {
                                    ...overlay.settings.widgetStyles?.recentWins,
                                    borderColor: e.target.value
                                  }
                                }
                              };
                              updateSettings(newSettings);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="style-note">
                      <p>💡 <strong>Note:</strong> Widget styling will be fully applied in a future update. These settings are saved but may not yet affect all widget appearances.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}
