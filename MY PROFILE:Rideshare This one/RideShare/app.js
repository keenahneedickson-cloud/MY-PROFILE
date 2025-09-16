const { useState, useEffect, useContext, createContext, useMemo, useCallback, memo } = React;

// Mock Data
const mockData = {
  user: {
    id: "user_12345",
    profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    fullName: "Marcus Johnson",
    email: "marcus.johnson@email.com",
    phone: "+1 (555) 123-4567",
    joinDate: new Date("2023-01-15"),
    lastActive: new Date()
  },
  
  metrics: {
    ridesCompleted: 127,
    righteousStreak: 12,
    pointsEarned: 2450,
    totalDistance: 1847.5,
    averageRating: 4.8,
    monthlyRides: [8, 12, 15, 18, 22, 19, 16, 20, 25, 23, 18, 21],
    weeklyActivity: [true, true, false, true, true, true, false]
  },
  
  badges: [
    {
      id: "first_ride",
      name: "First Ride",
      description: "Completed your very first ride",
      icon: "🚗",
      category: "milestone",
      earnedDate: new Date("2023-01-15"),
      requirements: "Complete 1 ride",
      rarity: "common",
      earned: true
    },
    {
      id: "century_club",
      name: "Century Club",
      description: "Completed 100 rides",
      icon: "💯",
      category: "milestone",
      earnedDate: new Date("2024-06-20"),
      requirements: "Complete 100 rides",
      rarity: "rare",
      earned: true
    },
    {
      id: "referral_champion",
      name: "Referral Champion",
      description: "Referred 5 new users",
      icon: "👥",
      category: "achievement",
      earnedDate: new Date("2024-03-10"),
      requirements: "Refer 5 users",
      rarity: "epic",
      earned: true
    },
    {
      id: "streak_master",
      name: "Streak Master",
      description: "Maintained 10-day riding streak",
      icon: "🔥",
      category: "achievement",
      earnedDate: new Date("2024-07-15"),
      requirements: "10-day consecutive rides",
      rarity: "rare",
      earned: true
    },
    {
      id: "distance_warrior",
      name: "Distance Warrior",
      description: "Travel 2000+ miles total",
      icon: "🏃‍♂️",
      category: "achievement",
      requirements: "Travel 2000 miles",
      rarity: "epic",
      earned: false,
      progress: 92
    },
    {
      id: "night_rider",
      name: "Night Rider",
      description: "Complete 50 night rides",
      icon: "🌙",
      category: "special",
      requirements: "50 night rides",
      rarity: "legendary",
      earned: false,
      progress: 34
    }
  ],
  
  settings: {
    rideAlerts: true,
    promotions: false,
    achievements: true,
    weeklyReports: true,
    pushNotifications: true
  },
  
  inspirationalMessage: "Trust in the Lord with all your heart and lean not on your own understanding. - Proverbs 3:5"
};

// Context
const AppContext = createContext();

// Custom Hooks
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
};

const useAnimatedCounter = (target, duration = 1000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      setCount(Math.floor(progress * target));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return count;
};

// Components
const LoadingSkeleton = memo(({ className = "", style = {} }) => (
  <div className={`loading-skeleton ${className}`} style={style}></div>
));

const MetricCard = memo(({ icon, value, label, onClick, animated = true }) => {
  const animatedValue = useAnimatedCounter(animated ? value : value, 1500);
  const displayValue = animated ? animatedValue : value;

  return (
    <div className="metric-card" onClick={onClick} tabIndex={0}>
      <span className="metric-icon">{icon}</span>
      <div className="metric-value">{displayValue.toLocaleString()}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
});

const BadgeCard = memo(({ badge, onClick }) => {
  const progressWidth = badge.progress ? `${badge.progress}%` : '100%';
  
  return (
    <div 
      className={`badge-card ${badge.earned ? 'earned' : ''} ${badge.rarity}`}
      onClick={() => onClick(badge)}
      tabIndex={0}
      role="button"
      aria-label={`${badge.name} badge${badge.earned ? ' - earned' : ' - not earned'}`}
    >
      <span className="badge-icon">{badge.icon}</span>
      <div className="badge-name">{badge.name}</div>
      <div className="badge-description">{badge.description}</div>
      {!badge.earned && badge.progress && (
        <div 
          className="badge-progress" 
          style={{ width: progressWidth }}
          aria-label={`Progress: ${badge.progress}%`}
        ></div>
      )}
    </div>
  );
});

const ProfileHeader = memo(({ user, onEditProfile }) => (
  <div className="profile-header">
    <div className="avatar-container">
      <img 
        src={user.profileImage} 
        alt={`${user.fullName}'s profile`}
        className="avatar"
        onClick={onEditProfile}
      />
      <div className="edit-icon" onClick={onEditProfile}>✏️</div>
    </div>
    <h1 className="user-name" onClick={onEditProfile}>{user.fullName}</h1>
    <p className="user-title">STRAIGHT-WAY Member</p>
  </div>
));

const ProgressChart = memo(({ data }) => {
  const chartRef = React.useRef(null);
  const chartInstance = React.useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [{
            label: 'Monthly Rides',
            data: data,
            borderColor: '#4facfe',
            backgroundColor: 'rgba(79, 172, 254, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0,0,0,0.1)'
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          }
        }
      });
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);

  return <canvas ref={chartRef}></canvas>;
});

const ProgressOverview = memo(({ metrics, onMetricClick }) => (
  <div className="progress-overview">
    <h2 className="section-title">
      📊 Progress Overview
    </h2>
    <div className="metrics-grid">
      <MetricCard
        icon="🚗"
        value={metrics.ridesCompleted}
        label="Rides Completed"
        onClick={() => onMetricClick('rides')}
      />
      <MetricCard
        icon="🔥"
        value={metrics.righteousStreak}
        label="Righteous Streak"
        onClick={() => onMetricClick('streak')}
      />
      <MetricCard
        icon="⭐"
        value={metrics.pointsEarned}
        label="Points Earned"
        onClick={() => onMetricClick('points')}
      />
    </div>
    <div className="chart-container">
      <ProgressChart data={metrics.monthlyRides} />
    </div>
  </div>
));

const BadgesSection = memo(({ badges, onBadgeClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const filteredBadges = useMemo(() => {
    return badges.filter(badge => {
      const matchesSearch = badge.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           badge.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || badge.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [badges, searchTerm, filterCategory]);

  const categories = useMemo(() => {
    const cats = [...new Set(badges.map(badge => badge.category))];
    return ['all', ...cats];
  }, [badges]);

  return (
    <div className="badges-section">
      <h2 className="section-title">
        🏆 Achievements
      </h2>
      <div className="badges-controls">
        <input
          type="text"
          placeholder="Search badges..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search badges"
        />
        <select
          className="filter-select"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filter badges by category"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div className="badges-grid">
        {filteredBadges.map(badge => (
          <BadgeCard
            key={badge.id}
            badge={badge}
            onClick={onBadgeClick}
          />
        ))}
      </div>
      {filteredBadges.length === 0 && (
        <p style={{ textAlign: 'center', color: '#7f8c8d', padding: '20px' }}>
          No badges found matching your criteria.
        </p>
      )}
    </div>
  );
});

const AccountSettings = memo(({ onEditInfo, onNotifications }) => (
  <div className="account-settings">
    <h2 className="section-title">
      ⚙️ Account Settings
    </h2>
    <div className="settings-grid">
      <button className="settings-button" onClick={onEditInfo}>
        <div className="settings-button-content">
          <span className="settings-icon">👤</span>
          <span className="settings-text">Edit Info</span>
        </div>
        <span className="arrow-icon">→</span>
      </button>
      <button className="settings-button" onClick={onNotifications}>
        <div className="settings-button-content">
          <span className="settings-icon">🔔</span>
          <span className="settings-text">Notifications</span>
        </div>
        <span className="arrow-icon">→</span>
      </button>
    </div>
  </div>
));

const Footer = memo(({ message }) => (
  <div className="footer">
    <p className="inspirational-message">{message}</p>
  </div>
));

const Modal = memo(({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
});

const EditProfileModal = memo(({ isOpen, onClose, user, onSave }) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    email: user.email,
    phone: user.phone
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Name is required';
    } else if (formData.fullName.length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (formData.phone && !/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      onClose();
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            className="form-input"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            required
          />
          {errors.fullName && <div style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }}>{errors.fullName}</div>}
        </div>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-input"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            required
          />
          {errors.email && <div style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }}>{errors.email}</div>}
        </div>
        
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input
            type="tel"
            className="form-input"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          {errors.phone && <div style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }}>{errors.phone}</div>}
        </div>
        
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
});

const NotificationSettingsModal = memo(({ isOpen, onClose, settings, onSave }) => {
  const [formData, setFormData] = useState(settings);

  const handleToggle = (key) => {
    setFormData(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Notification Settings">
      <form onSubmit={handleSubmit}>
        {Object.entries(formData).map(([key, value]) => (
          <div key={key} className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="form-label" style={{ marginBottom: 0 }}>
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            </label>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={value}
                onChange={() => handleToggle(key)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        ))}
        
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Settings
          </button>
        </div>
      </form>
    </Modal>
  );
});

const BadgeModal = memo(({ isOpen, onClose, badge }) => {
  if (!badge) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={badge.name}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>{badge.icon}</div>
        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>{badge.name}</div>
        <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '15px' }}>{badge.description}</div>
        
        {badge.earned ? (
          <div style={{ color: '#11998e', fontWeight: '500' }}>
            ✅ Earned on {badge.earnedDate?.toLocaleDateString()}
          </div>
        ) : (
          <div>
            <div style={{ color: '#ff6b6b', fontWeight: '500', marginBottom: '10px' }}>
              🎯 Not yet earned
            </div>
            {badge.progress && (
              <div>
                <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                  Progress: {badge.progress}%
                </div>
                <div style={{ 
                  width: '100%', 
                  height: '8px', 
                  backgroundColor: '#e1e8ed', 
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${badge.progress}%`,
                    height: '100%',
                    backgroundColor: '#4facfe',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          backgroundColor: '#f8f9ff', 
          borderRadius: '8px',
          fontSize: '12px',
          color: '#2c3e50'
        }}>
          <strong>Requirements:</strong> {badge.requirements}
        </div>
      </div>
    </Modal>
  );
});

// Main App Component
const App = () => {
  const [user, setUser] = useLocalStorage('straightway_user', mockData.user);
  const [metrics, setMetrics] = useLocalStorage('straightway_metrics', mockData.metrics);
  const [badges, setBadges] = useLocalStorage('straightway_badges', mockData.badges);
  const [settings, setSettings] = useLocalStorage('straightway_settings', mockData.settings);
  
  const [modals, setModals] = useState({
    editProfile: false,
    notifications: false,
    badge: false
  });
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const openModal = useCallback((modalName, data = null) => {
    setModals(prev => ({ ...prev, [modalName]: true }));
    if (modalName === 'badge') setSelectedBadge(data);
  }, []);

  const closeModal = useCallback((modalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
    if (modalName === 'badge') setSelectedBadge(null);
  }, []);

  const handleSaveProfile = useCallback((profileData) => {
    setUser(prev => ({ ...prev, ...profileData }));
  }, [setUser]);

  const handleSaveSettings = useCallback((settingsData) => {
    setSettings(settingsData);
  }, [setSettings]);

  const handleMetricClick = useCallback((metricType) => {
    console.log(`Clicked on ${metricType} metric`);
    // Could open detailed metric view
  }, []);

  const contextValue = useMemo(() => ({
    user, metrics, badges, settings,
    setUser, setMetrics, setBadges, setSettings
  }), [user, metrics, badges, settings, setUser, setMetrics, setBadges, setSettings]);

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-header">
          <LoadingSkeleton className="skeleton-circle" />
          <LoadingSkeleton className="skeleton-text" style={{ width: '60%', margin: '0 auto' }} />
        </div>
        <div style={{ padding: '25px 20px' }}>
          <LoadingSkeleton className="skeleton-text" style={{ width: '40%', marginBottom: '20px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
            <LoadingSkeleton style={{ height: '80px', borderRadius: '12px' }} />
            <LoadingSkeleton style={{ height: '80px', borderRadius: '12px' }} />
            <LoadingSkeleton style={{ height: '80px', borderRadius: '12px' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="profile-container">
        <ProfileHeader 
          user={user} 
          onEditProfile={() => openModal('editProfile')} 
        />
        
        <ProgressOverview 
          metrics={metrics} 
          onMetricClick={handleMetricClick} 
        />
        
        <BadgesSection 
          badges={badges} 
          onBadgeClick={(badge) => openModal('badge', badge)} 
        />
        
        <AccountSettings 
          onEditInfo={() => openModal('editProfile')}
          onNotifications={() => openModal('notifications')}
        />
        
        <Footer message={mockData.inspirationalMessage} />

        <EditProfileModal
          isOpen={modals.editProfile}
          onClose={() => closeModal('editProfile')}
          user={user}
          onSave={handleSaveProfile}
        />

        <NotificationSettingsModal
          isOpen={modals.notifications}
          onClose={() => closeModal('notifications')}
          settings={settings}
          onSave={handleSaveSettings}
        />

        <BadgeModal
          isOpen={modals.badge}
          onClose={() => closeModal('badge')}
          badge={selectedBadge}
        />
      </div>
    </AppContext.Provider>
  );
};

// Render the app
ReactDOM.render(<App />, document.getElementById('root'));