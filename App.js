import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Platform, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { theme } from './src/styles/theme';
import { storage } from './src/utils/storage';
import { generateTelemetryLog } from './src/utils/simulation';

// Components
import Onboarding from './src/components/Onboarding';
import Preferences from './src/components/Preferences';
import InstagramConnect from './src/components/InstagramConnect';
import AutomationPanel from './src/components/AutomationPanel';
import AnalyticsView from './src/components/AnalyticsView';
import ProfileSettings from './src/components/ProfileSettings';

// Icons
import { Terminal, Sliders, Instagram, Settings, BarChart2, Bell } from './src/components/Icons';

const { width, height } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';

export default function App() {
  // Navigation & Onboarding States
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [activeTab, setActiveTab] = useState('terminal'); // 'terminal', 'tuner', 'connect', 'analytics', 'settings'

  // Instagram Connection States
  const [username, setUsername] = useState('');
  const [cookies, setCookies] = useState('');
  const [connectionState, setConnectionState] = useState('disconnected'); // 'disconnected', 'connecting', 'connected'
  const [lastSync, setLastSync] = useState('');
  const [isSimulationMode, setIsSimulationMode] = useState(true);

  // Preference Settings
  const [boostedTags, setBoostedTags] = useState(['Artificial Intelligence', 'Technology', 'Startups']);
  const [mutedTags, setMutedTags] = useState(['Gaming']);

  // Automation / Telemetry States
  const [automationActive, setAutomationActive] = useState(false);
  const [automationSpeed, setAutomationSpeed] = useState('medium'); // 'safe', 'medium', 'fast'
  const [stealthMode, setStealthMode] = useState(true);
  
  const [relevanceIndex, setRelevanceIndex] = useState(50.0);
  const [completedActions, setCompletedActions] = useState(0);
  const [secondsSaved, setSecondsSaved] = useState(0);
  const [boostedCount, setBoostedCount] = useState(0);
  const [mutedCount, setMutedCount] = useState(0);
  
  const [logs, setLogs] = useState([
    { id: '1', time: new Date().toLocaleTimeString(), type: 'system', message: '[System] FeedFlow sandbox engine initialized.' }
  ]);
  const [currentPost, setCurrentPost] = useState(null);

  // Expanded stats & sync states
  const [syncInterval, setSyncInterval] = useState(6);
  const [baselineRelevanceIndex, setBaselineRelevanceIndex] = useState(50.0);
  const [notifications, setNotifications] = useState([
    { id: 'n1', time: new Date().toLocaleTimeString(), title: 'System Initialized', message: 'FeedFlow sync engine is ready.', type: 'system', read: false }
  ]);
  const [postScores, setPostScores] = useState([50, 50, 95, 50, 50, 50, 10, 50, 30, 30, 80, 50, 10, 50, 50]);
  const [ingestionCounts, setIngestionCounts] = useState({
    'Artificial Intelligence': 3,
    'Health': 2,
    'Technology': 0,
    'Startups': 0,
    'Business': 0,
    'Finance': 0,
    'Fitness': 0,
    'Education': 0,
    'Travel': 0,
    'Gaming': 0,
  });
  const [weekdayScores, setWeekdayScores] = useState({
    Mon: 72,
    Tue: 63,
    Wed: 65,
    Thu: 70,
    Fri: 72,
    Sat: 75,
    Sun: 50.0
  });
  const [showNotifications, setShowNotifications] = useState(false);

  // Gemini API & Hackathon stats states
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [customRules, setCustomRules] = useState('');
  const [aiAuditReport, setAiAuditReport] = useState('');
  const [historicalIndexSeries, setHistoricalIndexSeries] = useState([50.0, 52.5, 55.0, 53.2, 58.0, 60.5, 63.1, 62.4, 65.0, 68.3]);
  const [customTopics, setCustomTopics] = useState([]);

  // Keep a mutable reference to relevance index to avoid restarting interval on every tick
  const relevanceRef = useRef(relevanceIndex);
  useEffect(() => {
    relevanceRef.current = relevanceIndex;
  }, [relevanceIndex]);

  // Load persistent configurations on start
  useEffect(() => {
    async function loadConfig() {
      const savedUser = await storage.load(storage.KEYS.INSTAGRAM_USER, '');
      const savedCookies = await storage.load(storage.KEYS.INSTAGRAM_COOKIE, '');
      const savedStatus = await storage.load(storage.KEYS.CONNECTION_STATUS, 'disconnected');
      const savedBoosted = await storage.load(storage.KEYS.BOOSTED_TAGS, ['Artificial Intelligence', 'Technology', 'Startups']);
      const savedMuted = await storage.load(storage.KEYS.MUTED_TAGS, ['Gaming']);
      const savedSpeed = await storage.load(storage.KEYS.AUTOMATION_SPEED, 'medium');
      const savedRelevance = await storage.load(storage.KEYS.RELEVANCE_INDEX, 50.0);
      const savedActions = await storage.load(storage.KEYS.COMPLETED_ACTIONS, 0);
      const savedSeconds = await storage.load(storage.KEYS.SECONDS_SAVED, 0);
      const savedHasOnboarded = await storage.load(storage.KEYS.HAS_ONBOARDED, false);

      const savedSyncInterval = await storage.load(storage.KEYS.SYNC_INTERVAL, 6);
      const savedBaseline = await storage.load(storage.KEYS.BASELINE_RELEVANCE, 50.0);
      const savedNotifications = await storage.load(storage.KEYS.NOTIFICATIONS, [
        { id: 'n1', time: new Date().toLocaleTimeString(), title: 'System Initialized', message: 'FeedFlow sync engine is ready.', type: 'system', read: false }
      ]);
      const savedPostScores = await storage.load(storage.KEYS.POST_SCORES, [50, 50, 95, 50, 50, 50, 10, 50, 30, 30, 80, 50, 10, 50, 50]);
      const savedIngestion = await storage.load(storage.KEYS.INGESTION_COUNTS, {
        'Artificial Intelligence': 3,
        'Health': 2,
        'Technology': 0,
        'Startups': 0,
        'Business': 0,
        'Finance': 0,
        'Fitness': 0,
        'Education': 0,
        'Travel': 0,
        'Gaming': 0,
      });
      const savedWeekday = await storage.load(storage.KEYS.WEEKDAY_SCORES, {
        Mon: 72,
        Tue: 63,
        Wed: 65,
        Thu: 70,
        Fri: 72,
        Sat: 75,
        Sun: 50.0
      });

      setUsername(savedUser);
      setCookies(savedCookies);
      setConnectionState(savedStatus);
      setBoostedTags(savedBoosted);
      setMutedTags(savedMuted);
      setAutomationSpeed(savedSpeed);
      setRelevanceIndex(savedRelevance);
      setCompletedActions(savedActions);
      setSecondsSaved(savedSeconds);
      setHasOnboarded(savedHasOnboarded);

      const savedApiKey = await storage.load(storage.KEYS.GEMINI_API_KEY, '');
      const savedCustomRules = await storage.load(storage.KEYS.CUSTOM_RULES, '');
      const savedAiReport = await storage.load(storage.KEYS.AI_DIAGNOSTIC_REPORT, '');
      const savedHistoricalSeries = await storage.load(storage.KEYS.HISTORICAL_INDEX_SERIES, [50.0, 52.5, 55.0, 53.2, 58.0, 60.5, 63.1, 62.4, 65.0, 68.3]);
      const savedCustomTopics = await storage.load(storage.KEYS.CUSTOM_TOPICS, []);

      setGeminiApiKey(savedApiKey);
      setCustomRules(savedCustomRules);
      setAiAuditReport(savedAiReport);
      setHistoricalIndexSeries(savedHistoricalSeries);
      setCustomTopics(savedCustomTopics);

      setSyncInterval(savedSyncInterval);
      setBaselineRelevanceIndex(savedBaseline);
      setNotifications(savedNotifications);
      setPostScores(savedPostScores);
      setIngestionCounts(savedIngestion);
      setWeekdayScores(savedWeekday);
    }
    loadConfig();
  }, []);

  // Save changes to storage
  useEffect(() => {
    storage.save(storage.KEYS.INSTAGRAM_USER, username);
    storage.save(storage.KEYS.INSTAGRAM_COOKIE, cookies);
    storage.save(storage.KEYS.CONNECTION_STATUS, connectionState);
  }, [username, cookies, connectionState]);

  useEffect(() => {
    storage.save(storage.KEYS.BOOSTED_TAGS, boostedTags);
    storage.save(storage.KEYS.MUTED_TAGS, mutedTags);
  }, [boostedTags, mutedTags]);

  useEffect(() => {
    storage.save(storage.KEYS.AUTOMATION_SPEED, automationSpeed);
  }, [automationSpeed]);

  useEffect(() => {
    storage.save(storage.KEYS.SYNC_INTERVAL, syncInterval);
  }, [syncInterval]);

  useEffect(() => {
    storage.save(storage.KEYS.BASELINE_RELEVANCE, baselineRelevanceIndex);
  }, [baselineRelevanceIndex]);

  useEffect(() => {
    storage.save(storage.KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  useEffect(() => {
    storage.save(storage.KEYS.POST_SCORES, postScores);
  }, [postScores]);

  useEffect(() => {
    storage.save(storage.KEYS.INGESTION_COUNTS, ingestionCounts);
  }, [ingestionCounts]);

  useEffect(() => {
    storage.save(storage.KEYS.WEEKDAY_SCORES, weekdayScores);
  }, [weekdayScores]);

  useEffect(() => {
    storage.save(storage.KEYS.GEMINI_API_KEY, geminiApiKey);
  }, [geminiApiKey]);

  useEffect(() => {
    storage.save(storage.KEYS.CUSTOM_RULES, customRules);
  }, [customRules]);

  useEffect(() => {
    storage.save(storage.KEYS.CUSTOM_TOPICS, customTopics);
  }, [customTopics]);

  useEffect(() => {
    storage.save(storage.KEYS.AI_DIAGNOSTIC_REPORT, aiAuditReport);
  }, [aiAuditReport]);

  useEffect(() => {
    storage.save(storage.KEYS.HISTORICAL_INDEX_SERIES, historicalIndexSeries);
  }, [historicalIndexSeries]);

  // Set baseline index when connection changes to connected
  useEffect(() => {
    if (connectionState === 'connected') {
      setBaselineRelevanceIndex(relevanceRef.current);
    }
  }, [connectionState]);

  // Debounced / Standby state sync for metrics (resolves high-frequency disk write bottleneck)
  useEffect(() => {
    if (!automationActive) {
      storage.save(storage.KEYS.RELEVANCE_INDEX, relevanceIndex);
      storage.save(storage.KEYS.COMPLETED_ACTIONS, completedActions);
      storage.save(storage.KEYS.SECONDS_SAVED, secondsSaved);
      return;
    }

    const debounceSave = setTimeout(() => {
      storage.save(storage.KEYS.RELEVANCE_INDEX, relevanceIndex);
      storage.save(storage.KEYS.COMPLETED_ACTIONS, completedActions);
      storage.save(storage.KEYS.SECONDS_SAVED, secondsSaved);
    }, 5000);

    return () => clearTimeout(debounceSave);
  }, [relevanceIndex, completedActions, secondsSaved, automationActive]);

  // Trigger manual sync callback
  const triggerAISync = () => {
    setLastSync(new Date().toLocaleTimeString());
    
    // Simulate scoring and personalization update
    setRelevanceIndex(prev => {
      const distance = 99.2 - prev;
      const next = prev + distance * 0.15; // significant jump
      const val = parseFloat((next > 99.2 ? 99.2 : next).toFixed(1));
      
      // Update weekday score
      const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'short' });
      setWeekdayScores(w => ({ ...w, [currentDay]: val }));
      
      // Append to historical index series
      setHistoricalIndexSeries(s => [...s.slice(1), val]);
      
      return next > 99.2 ? 99.2 : next;
    });

    // Generate fresh post scores based on user weights
    setPostScores(prev => {
      const nextScores = prev.map(() => {
        const randomChoice = Math.random();
        if (randomChoice < 0.7) {
          return Math.floor(Math.random() * 20) + 75; // 75-95
        } else {
          return Math.floor(Math.random() * 40) + 10; // 10-50
        }
      });
      return nextScores;
    });

    // Add a new system log
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      time: timestamp,
      type: 'system',
      message: `[System Sync] Manual feed sync triggered. Relevance score adjusted and optimized.`
    }].slice(-40));

    // Add notification
    const newNotification = {
      id: Math.random().toString(36).substring(7),
      time: timestamp,
      title: 'Manual Sync Complete',
      message: 'Instagram feed synchronized and personalization weights recalculated.',
      type: 'sync',
      read: false
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 30));
  };

  // Simulated Background Sync Interval Check
  useEffect(() => {
    if (connectionState !== 'connected') return;

    // Simulate hourly runs: 1 hour sync = 20 seconds of real-time for demo/test
    const runDemoInterval = syncInterval * 20000; 

    const syncTimer = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      
      // Personalize index jump slightly
      setRelevanceIndex(prev => {
        const next = prev + (99.2 - prev) * 0.05;
        const val = parseFloat((next > 99.2 ? 99.2 : next).toFixed(1));
        const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'short' });
        setWeekdayScores(w => ({ ...w, [currentDay]: val }));
        setHistoricalIndexSeries(s => [...s.slice(1), val]);
        return next > 99.2 ? 99.2 : next;
      });

      // Update post scores
      setPostScores(prev => {
        const shifted = prev.slice(1);
        const newScore = Math.floor(Math.random() * 40) + (boostedTags.length > 0 ? 55 : 30);
        return [...shifted, newScore > 100 ? 100 : newScore];
      });

      // Add log
      setLogs(prev => [...prev, {
        id: Math.random().toString(36).substring(7),
        time: timestamp,
        type: 'system',
        message: `[Background Sync] Automated sync running (${syncInterval}h interval). Updated feed score.`
      }].slice(-40));

      // Add notification
      const newNotification = {
        id: Math.random().toString(36).substring(7),
        time: timestamp,
        title: 'Automated Sync',
        message: `Background feed sync complete (scheduled every ${syncInterval} hours).`,
        type: 'sync',
        read: false
      };
      setNotifications(prev => [newNotification, ...prev].slice(0, 30));
    }, runDemoInterval);

    return () => clearInterval(syncTimer);
  }, [connectionState, syncInterval, boostedTags]);

  // Main Reactive Log Telemetry Loop
  useEffect(() => {
    if (!automationActive) return;

    // Check speed mapping
    const delay = 
      automationSpeed === 'safe' ? 5000 :
      automationSpeed === 'medium' ? 3000 : 1500;

    const runTelemetryAgent = () => {
      // Pass the current relevance score from the ref to simulation module
      const logDetails = generateTelemetryLog(boostedTags, mutedTags, relevanceRef.current);
      
      const timestamp = new Date().toLocaleTimeString();
      const nextLog = {
        id: Math.random().toString(36).substring(7),
        time: timestamp,
        type: logDetails.type,
        message: logDetails.message
      };

      setLogs(prev => [...prev, nextLog].slice(-40)); // keep last 40 entries

      if (logDetails.type !== 'system') {
        setCurrentPost({
          type: logDetails.type,
          topic: logDetails.topic,
          handle: logDetails.handle,
          tag: logDetails.tag
        });

        // Record metrics
        setCompletedActions(prev => prev + 1);
        setSecondsSaved(prev => prev + logDetails.timeSaved);

        if (logDetails.type === 'boost') {
          setBoostedCount(prev => prev + 1);
        } else {
          setMutedCount(prev => prev + 1);

          // Add a notification for post filtering
          const newNotification = {
            id: Math.random().toString(36).substring(7),
            time: timestamp,
            title: 'Content Filtered',
            message: `Filtered post by ${logDetails.handle} containing unwanted ${logDetails.topic} content.`,
            type: 'filter',
            read: false
          };
          setNotifications(prev => [newNotification, ...prev].slice(0, 30));
        }

        // Increment Ingestion count
        setIngestionCounts(prev => ({
          ...prev,
          [logDetails.topic]: (prev[logDetails.topic] || 0) + 1
        }));

        // Append to post scores
        setPostScores(prev => {
          const shifted = prev.slice(1);
          const scoreVal = logDetails.type === 'boost'
            ? Math.floor(Math.random() * 20) + 80 // 80-99
            : Math.floor(Math.random() * 30) + 10; // 10-40
          return [...shifted, scoreVal];
        });

        // Increment relevance dynamically (relevance rises asymptotically)
        setRelevanceIndex(prev => {
          const next = prev + logDetails.relevanceDelta;
          const val = parseFloat((next > 99.2 ? 99.2 : next).toFixed(1));
          const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'short' });
          setWeekdayScores(w => ({ ...w, [currentDay]: val }));
          setHistoricalIndexSeries(s => [...s.slice(1), val]);
          return next > 99.2 ? 99.2 : next;
        });
      } else {
        setCurrentPost(null);
      }
    };

    // Run first step instantly
    runTelemetryAgent();

    const interval = setInterval(runTelemetryAgent, delay);
    return () => clearInterval(interval);
  }, [automationActive, automationSpeed, boostedTags, mutedTags]);

  const handleResetApp = async () => {
    await storage.clear();
    setHasOnboarded(false);
    setActiveTab('terminal');
    setUsername('');
    setCookies('');
    setConnectionState('disconnected');
    setBoostedTags(['Artificial Intelligence', 'Technology', 'Startups']);
    setMutedTags(['Gaming']);
    setAutomationActive(false);
    setAutomationSpeed('medium');
    setRelevanceIndex(50.0);
    setCompletedActions(0);
    setSecondsSaved(0);
    setBoostedCount(0);
    setMutedCount(0);
    setSyncInterval(6);
    setBaselineRelevanceIndex(50.0);
    setNotifications([
      { id: 'n1', time: new Date().toLocaleTimeString(), title: 'System Initialized', message: 'FeedFlow sync engine is ready.', type: 'system', read: false }
    ]);
    setPostScores([50, 50, 95, 50, 50, 50, 10, 50, 30, 30, 80, 50, 10, 50, 50]);
    setIngestionCounts({
      'Artificial Intelligence': 3,
      'Health': 2,
      'Technology': 0,
      'Startups': 0,
      'Business': 0,
      'Finance': 0,
      'Fitness': 0,
      'Education': 0,
      'Travel': 0,
      'Gaming': 0,
    });
    setWeekdayScores({
      Mon: 72,
      Tue: 63,
      Wed: 65,
      Thu: 70,
      Fri: 72,
      Sat: 75,
      Sun: 50.0
    });
    setGeminiApiKey('');
    setCustomRules('');
    setAiAuditReport('');
    setHistoricalIndexSeries([50.0, 52.5, 55.0, 53.2, 58.0, 60.5, 63.1, 62.4, 65.0, 68.3]);
    setLogs([
      { id: '1', time: new Date().toLocaleTimeString(), type: 'system', message: '[System] Sandbox cleared and reset.' }
    ]);
    setCurrentPost(null);
  };

  const handleOnboardingComplete = () => {
    setHasOnboarded(true);
    storage.save(storage.KEYS.HAS_ONBOARDED, true);
  };

  // Render Screens based on Active Tab
  const renderTabContent = () => {
    switch (activeTab) {
      case 'terminal':
        return (
          <AutomationPanel 
            automationActive={automationActive}
            setAutomationActive={setAutomationActive}
            logs={logs}
            currentPost={currentPost}
            automationSpeed={automationSpeed}
            relevanceIndex={relevanceIndex}
            baselineRelevanceIndex={baselineRelevanceIndex}
            username={username}
            connectionState={connectionState}
            syncInterval={syncInterval}
            triggerAISync={triggerAISync}
            setActiveTab={setActiveTab}
          />
        );
      case 'tuner':
        return (
          <Preferences 
            boostedTags={boostedTags}
            setBoostedTags={setBoostedTags}
            mutedTags={mutedTags}
            setMutedTags={setMutedTags}
            customRules={customRules}
            setCustomRules={setCustomRules}
            geminiApiKey={geminiApiKey}
            customTopics={customTopics}
            setCustomTopics={setCustomTopics}
          />
        );
      case 'connect':
        return (
          <InstagramConnect 
            username={username}
            setUsername={setUsername}
            cookies={cookies}
            setCookies={setCookies}
            connectionState={connectionState}
            setConnectionState={setConnectionState}
            lastSync={lastSync}
            setLastSync={setLastSync}
            isSimulationMode={isSimulationMode}
            setIsSimulationMode={setIsSimulationMode}
          />
        );
      case 'analytics':
        return (
          <AnalyticsView 
            relevanceIndex={relevanceIndex}
            completedActions={completedActions}
            secondsSaved={secondsSaved}
            automationActive={automationActive}
            lastSync={lastSync}
            boostedCount={boostedCount}
            mutedCount={mutedCount}
            postScores={postScores}
            ingestionCounts={ingestionCounts}
            weekdayScores={weekdayScores}
            boostedTags={boostedTags}
            mutedTags={mutedTags}
            baselineRelevanceIndex={baselineRelevanceIndex}
            historicalIndexSeries={historicalIndexSeries}
            setHistoricalIndexSeries={setHistoricalIndexSeries}
            aiAuditReport={aiAuditReport}
            setAiAuditReport={setAiAuditReport}
            geminiApiKey={geminiApiKey}
          />
        );
      case 'settings':
        return (
          <ProfileSettings 
            username={username}
            setUsername={setUsername}
            automationSpeed={automationSpeed}
            setAutomationSpeed={setAutomationSpeed}
            stealthMode={stealthMode}
            setStealthMode={setStealthMode}
            cookies={cookies}
            setCookies={setCookies}
            onResetApp={handleResetApp}
            connectionState={connectionState}
            setConnectionState={setConnectionState}
            syncInterval={syncInterval}
            setSyncInterval={setSyncInterval}
            boostedTags={boostedTags}
            mutedTags={mutedTags}
            relevanceIndex={relevanceIndex}
            geminiApiKey={geminiApiKey}
            setGeminiApiKey={setGeminiApiKey}
            customTopics={customTopics}
          />
        );
      default:
        return null;
    }
  };

  // Full Screen Onboarding Render
  if (!hasOnboarded) {
    return (
      <View style={styles.webContainer}>
        <View style={IS_WEB ? styles.phoneShell : styles.mobileFull}>
          <Onboarding onComplete={handleOnboardingComplete} />
          <StatusBar style="light" />
        </View>
      </View>
    );
  }

  const appView = (
    <View style={styles.appContainer}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>FeedFlow</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.activeLabel}>
            <View style={[styles.pulseDot, { backgroundColor: automationActive ? theme.colors.success : theme.colors.textMuted }]} />
            <Text style={styles.pulseText}>{automationActive ? 'OPTIMIZING' : 'STANDBY'}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.bellButton}
            onPress={() => {
              setShowNotifications(true);
              setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            }}
          >
            <Bell size={20} color="#FFFFFF" />
            {notifications.some(n => !n.read) && (
              <View style={styles.bellBadge} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Body */}
      <View style={styles.contentBody}>
        {renderTabContent()}
        
        {/* Notifications Overlay Panel */}
        {showNotifications && (
          <View style={styles.notificationModal}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>Notifications</Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity 
                  onPress={() => setNotifications([])}
                  style={styles.clearAllBtn}
                >
                  <Text style={styles.clearAllText}>Clear All</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setShowNotifications(false)}
                  style={styles.closeModalBtn}
                >
                  <Text style={styles.closeModalText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <ScrollView 
              style={styles.notificationList} 
              contentContainerStyle={styles.notificationListContent}
              showsVerticalScrollIndicator={false}
            >
              {notifications.length === 0 ? (
                <View style={styles.emptyNotifications}>
                  <Text style={styles.emptyNotificationsText}>No notifications yet.</Text>
                </View>
              ) : (
                notifications.map((n) => (
                  <View 
                    key={n.id} 
                    style={[
                      styles.notificationCard,
                      n.type === 'sync' ? styles.notificationSync : styles.notificationFilter
                    ]}
                  >
                    <View style={styles.notificationRow}>
                      <Text style={styles.notificationItemTitle}>{n.title}</Text>
                      <Text style={styles.notificationTime}>{n.time}</Text>
                    </View>
                    <Text style={styles.notificationMessage}>{n.message}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Navigation Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'terminal' && styles.tabActive]} 
          onPress={() => setActiveTab('terminal')}
        >
          <Terminal size={20} color={activeTab === 'terminal' ? '#FFFFFF' : theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === 'terminal' && styles.tabLabelActive]}>Console</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'tuner' && styles.tabActive]} 
          onPress={() => setActiveTab('tuner')}
        >
          <Sliders size={20} color={activeTab === 'tuner' ? '#FFFFFF' : theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === 'tuner' && styles.tabLabelActive]}>Tuner</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'connect' && styles.tabActive]} 
          onPress={() => setActiveTab('connect')}
        >
          <Instagram size={20} color={activeTab === 'connect' ? '#FFFFFF' : theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === 'connect' && styles.tabLabelActive]}>Connect</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'analytics' && styles.tabActive]} 
          onPress={() => setActiveTab('analytics')}
        >
          <BarChart2 size={20} color={activeTab === 'analytics' ? '#FFFFFF' : theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === 'analytics' && styles.tabLabelActive]}>Stats</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'settings' && styles.tabActive]} 
          onPress={() => setActiveTab('settings')}
        >
          <Settings size={20} color={activeTab === 'settings' ? '#FFFFFF' : theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === 'settings' && styles.tabLabelActive]}>Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.webContainer}>
      <StatusBar style="light" />
      {IS_WEB ? (
        <View style={styles.webWrapper}>
          {/* Header titles for Desktop Web View */}
          <View style={styles.infoCol}>
            <Text style={styles.webPromoTitle}>FeedFlow Personalizer</Text>
            <Text style={styles.webPromoDesc}>
              Algorithm Optimization Dashboard. Boost target topics, mute noise, and train your Instagram feed in real-time.
            </Text>
            <View style={styles.diagnosticCard}>
              <Text style={styles.diagTitle}>Sandbox Engine Diagnostics</Text>
              <Text style={styles.diagText}>• Local Telemetry: Active</Text>
              <Text style={styles.diagText}>• Cookie Authenticator: Ready</Text>
              <Text style={styles.diagText}>• Target Model: Relevance Controller</Text>
            </View>
          </View>
          
          {/* Centered Phone Shell */}
          <View style={styles.phoneShell}>
            {appView}
          </View>
        </View>
      ) : (
        <View style={styles.mobileFull}>
          {appView}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    backgroundColor: '#030305',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 80,
    width: '100%',
    height: '100%',
    padding: 24,
  },
  infoCol: {
    maxWidth: 380,
    gap: 16,
    display: 'flex',
  },
  webPromoTitle: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
  },
  webPromoDesc: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  diagnosticCard: {
    ...theme.glassmorphism,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginTop: 20,
    gap: 6,
  },
  diagTitle: {
    color: theme.colors.success,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  diagText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  phoneShell: {
    width: 390,
    height: 844,
    borderRadius: 44,
    borderWidth: 10,
    borderColor: '#1e293b',
    overflow: 'hidden',
    backgroundColor: theme.colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 35,
  },
  mobileFull: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.background,
  },
  appContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'space-between',
  },
  topBar: {
    height: 64,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.padding.md,
    paddingTop: 10,
  },
  topTitle: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  activeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    gap: 6,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pulseText: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  contentBody: {
    flex: 1,
    overflow: 'hidden',
  },
  tabBar: {
    height: 68,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 6,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
    gap: 4,
  },
  tabActive: {
    borderTopWidth: 2,
    borderTopColor: theme.colors.success,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  bellButton: {
    position: 'relative',
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  notificationModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(7, 8, 11, 0.98)',
    zIndex: 1000,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(20, 24, 35, 0.9)',
  },
  notificationTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  clearAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearAllText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  closeModalBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  closeModalText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  notificationList: {
    flex: 1,
  },
  notificationListContent: {
    padding: 16,
    gap: 12,
  },
  emptyNotifications: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyNotificationsText: {
    color: '#64748B',
    fontSize: 13,
  },
  notificationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 12,
  },
  notificationSync: {
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  notificationFilter: {
    borderLeftWidth: 3,
    borderLeftColor: '#10B981',
  },
  notificationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationItemTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  notificationTime: {
    color: '#64748B',
    fontSize: 10,
  },
  notificationMessage: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 14,
  },
});
