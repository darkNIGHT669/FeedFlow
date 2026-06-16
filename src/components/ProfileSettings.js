import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { theme } from '../styles/theme';
import { Shield, Key, Eye, HelpCircle, LogOut, Sliders, Instagram, Sparkles } from './Icons';

// Gemini Sandbox keyword lists for local fallback
const CLASSIFICATION_KEYWORDS = {
  'Artificial Intelligence': ['ai', 'artificial', 'intelligence', 'machine learning', 'deep learning', 'chatgpt', 'llm', 'openai', 'deepmind', 'reasoning', 'neural', 'model', 'llms', 'gpt', 'agentic'],
  'Technology': ['tech', 'technology', 'innovation', 'gadget', 'future', 'digital', 'device', 'wired', 'verge', 'silicon'],
  'Startups': ['startup', 'founder', 'founderlife', 'founder life', 'venture', 'vc', 'saas', 'ycombinator', 'sequoia', 'producthunt', 'funding', 'founder'],
  'Business': ['business', 'entrepreneur', 'strategy', 'marketing', 'hbr', 'forbes', 'company', 'consulting'],
  'Finance': ['finance', 'invest', 'stock', 'personalfinance', 'bloomberg', 'wsj', 'money', 'market', 'rate', 'crypto', 'bond'],
  'Fitness': ['fitness', 'workout', 'gym', 'hypertrophy', 'squat', 'form', 'exercise', 'training', 'lifting', 'muscle'],
  'Health': ['health', 'nutrition', 'wellness', 'sleep', 'huberman', 'diet', 'gut', 'circadian', 'wellness'],
  'Education': ['education', 'learn', 'science', 'history', 'math', 'kurzgesagt', 'ted', 'course', 'university'],
  'Travel': ['travel', 'explore', 'wanderlust', 'backpack', 'trip', 'destination', 'alps', 'natgeo', 'itinerary'],
  'Gaming': ['gaming', 'gamer', 'game', 'indie', 'steam', 'ign', 'xbox', 'playstation', 'console', 'nintendo'],
};

export default function ProfileSettings({ 
  username, 
  setUsername,
  automationSpeed, 
  setAutomationSpeed,
  stealthMode,
  setStealthMode,
  cookies,
  setCookies,
  onResetApp,
  connectionState,
  setConnectionState,
  syncInterval,
  setSyncInterval,
  boostedTags,
  mutedTags,
  relevanceIndex,
  geminiApiKey,
  setGeminiApiKey,
  customTopics = []
}) {
  // Input fields for link form
  const [inputUser, setInputUser] = useState(username || '');
  const [inputCookies, setInputCookies] = useState(cookies || '');
  const [connectError, setConnectError] = useState('');

  // Gemini Sandbox States
  const [playgroundCaption, setPlaygroundCaption] = useState('OpenAI launches a new AI model with agentic reasoning');
  const [classificationResult, setClassificationResult] = useState(null);
  const [isRunningClassification, setIsRunningClassification] = useState(false);
  const [sandboxMessage, setSandboxMessage] = useState('');

  // Link profile helper
  const handleConnect = () => {
    if (!inputUser.trim()) {
      setConnectError('Please enter a username');
      return;
    }
    setConnectError('');
    setConnectionState('connecting');

    setTimeout(() => {
      setUsername(inputUser);
      setCookies(inputCookies);
      setConnectionState('connected');
    }, 1500);
  };

  const handleDisconnect = () => {
    setConnectionState('disconnected');
    setUsername('');
    setCookies('');
    setInputUser('');
    setInputCookies('');
  };

  // Run live classification via Gemini REST or local fallback
  const runAIClassification = () => {
    setIsRunningClassification(true);
    setSandboxMessage('');

    if (geminiApiKey) {
      const allCategories = [...Object.keys(CLASSIFICATION_KEYWORDS), ...customTopics];
      // Real Gemini API Call
      const prompt = `Classify this social media caption into EXACTLY ONE of the following categories:
${allCategories.join(', ')}.

Caption: "${playgroundCaption}"

Output your response as a valid JSON object matching this schema:
{
  "matched_category": "CategoryName",
  "confidence_percentage": 90,
  "rationale": "One sentence explanation of why it fits."
}
Return ONLY the raw JSON. Do not enclose it in markdown blocks.`;

      fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      })
      .then(res => res.json())
      .then(data => {
        try {
          const rawText = data.candidates[0].content.parts[0].text;
          let cleaned = rawText.trim();
          if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
          } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
          }
          const parsed = JSON.parse(cleaned.trim());
          
          const category = parsed.matched_category;
          const confidence = parsed.confidence_percentage;

          // Compute weights
          let weightScore = 0;
          let personalizationMatch = 50;

          if (boostedTags.includes(category)) {
            weightScore = 8;
            personalizationMatch = 90;
          } else if (mutedTags.includes(category)) {
            weightScore = -8;
            personalizationMatch = 10;
          } else {
            weightScore = 2;
            personalizationMatch = 60;
          }

          setClassificationResult({
            category,
            confidence,
            weight: weightScore >= 0 ? `+${weightScore}` : `${weightScore}`,
            match: personalizationMatch,
            status: 'real_llm_connected',
            rationale: parsed.rationale
          });
          setSandboxMessage('Parsed successfully via Gemini LLM.');
        } catch (e) {
          console.error(e);
          runLocalClassification();
          setSandboxMessage('JSON parse error. Switched to local simulation.');
        }
        setIsRunningClassification(false);
      })
      .catch(err => {
        console.error(err);
        runLocalClassification();
        setSandboxMessage('API query failed. Switched to local simulation.');
        setIsRunningClassification(false);
      });
    } else {
      // Offline local simulation compiler
      setTimeout(() => {
        runLocalClassification();
        setSandboxMessage('Processed (Local Simulation Mode - No API Key set)');
        setIsRunningClassification(false);
      }, 1000);
    }
  };

  const runLocalClassification = () => {
    const normalized = playgroundCaption.toLowerCase();
    let matchedCategory = 'Technology'; // default fallback
    let maxMatches = 0;

    // Dynamic keyword expansion to support custom topics in local simulation fallback
    const extendedKeywords = { ...CLASSIFICATION_KEYWORDS };
    customTopics.forEach(topic => {
      const cleanTopic = topic.toLowerCase().replace(/\s+/g, '');
      extendedKeywords[topic] = [cleanTopic, ...topic.toLowerCase().split(/\s+/)];
    });

    // Scan keywords
    Object.entries(extendedKeywords).forEach(([category, keywords]) => {
      let matches = 0;
      keywords.forEach(keyword => {
        if (normalized.includes(keyword)) {
          matches += 1;
        }
      });
      if (matches > maxMatches) {
        maxMatches = matches;
        matchedCategory = category;
      }
    });

    // Calculate confidence rate
    let confidence = 45; // base
    if (maxMatches > 0) {
      confidence = 65 + Math.min(30, maxMatches * 10) + Math.floor(Math.random() * 5);
    } else {
      confidence = 45 + Math.floor(Math.random() * 15);
    }
    confidence = Math.min(98, confidence);

    // Determine weight score and personalization match based on user tuner settings
    let weightScore = 0;
    let personalizationMatch = 50;

    if (boostedTags.includes(matchedCategory)) {
      weightScore = 8;
      personalizationMatch = 90;
    } else if (mutedTags.includes(matchedCategory)) {
      weightScore = -8;
      personalizationMatch = 10;
    } else {
      weightScore = 2;
      personalizationMatch = 60;
    }

    setClassificationResult({
      category: matchedCategory,
      confidence,
      weight: weightScore >= 0 ? `+${weightScore}` : `${weightScore}`,
      match: personalizationMatch,
      status: 'offline_simulation_fallback',
      rationale: 'Scanned local keyword density matrix (No active Google API Key configuration found).'
    });
  };

  // Format the JSON result for terminal display
  const getTerminalJson = () => {
    if (!classificationResult) return '';
    return JSON.stringify({
      classification: {
        matched_category: classificationResult.category,
        confidence_index: `${classificationResult.confidence}%`,
        weight_tuning: classificationResult.weight,
        user_alignment: `${classificationResult.match}%`,
        engine_status: classificationResult.status,
        diagnostic_log: classificationResult.rationale
      }
    }, null, 2);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings & Profile</Text>

      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>
              {username ? username.slice(0, 2).toUpperCase() : 'DV'}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.usernameText}>@{username || 'developer_session'}</Text>
            <Text style={styles.userTier}>FeedFlow Diagnostics Sandbox</Text>
          </View>
        </View>

        {/* 1. Simulated Social Profile Card */}
        <Text style={styles.sectionTitle}>Simulated Node Connection</Text>
        {connectionState === 'connected' ? (
          <View style={styles.connectedCard}>
            <View style={styles.profileLeft}>
              <View style={styles.instagramIconContainer}>
                <Instagram size={18} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.profileHandle}>instagram://@{username || 'ig_zuck'}</Text>
                <Text style={styles.profileStatusText}>Node Status: [ONLINE]</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.disconnectBtn} onPress={handleDisconnect}>
              <Text style={styles.disconnectBtnText}>[DISCONNECT]</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardDesc}>
              Link simulated account nodes to customize intervals and diagnostic playground classifiers.
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Instagram Username (e.g. ig_zuck)"
                placeholderTextColor={theme.colors.textMuted}
                value={inputUser}
                onChangeText={setInputUser}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="Session Cookies (sessionid)"
                placeholderTextColor={theme.colors.textMuted}
                value={inputCookies}
                onChangeText={setInputCookies}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            {connectError ? <Text style={styles.errorText}>{connectError}</Text> : null}
            <TouchableOpacity style={styles.connectSubmitBtn} onPress={handleConnect}>
              <Text style={styles.connectSubmitBtnText}>
                {connectionState === 'connecting' ? 'CONNECTING NODE...' : '[CONNECT NODE]'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 2. Automation Configuration (Sync Period Configurator) */}
        <Text style={styles.sectionTitle}>Sync Engine Config</Text>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sliders size={16} color={theme.colors.success} />
            <Text style={styles.cardTitle}>Sync Cycle Interval</Text>
            <Text style={styles.syncIntervalLabel}>Freq: every {syncInterval}h</Text>
          </View>
          <Text style={styles.cardDesc}>
            Configure the automated run rate for feed optimization sweeps. Background metrics recalculate dynamically after each cycle completion.
          </Text>

          <View style={styles.syncButtonGroup}>
            {[1, 4, 6, 8].map((hours) => (
              <TouchableOpacity
                key={hours}
                style={[
                  styles.syncBtn,
                  syncInterval === hours && styles.syncBtnActive
                ]}
                onPress={() => setSyncInterval(hours)}
              >
                <Text style={[
                  styles.syncBtnText,
                  syncInterval === hours && styles.syncBtnTextActive
                ]}>
                  {hours} Hour{hours > 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Speed Controls */}
        <Text style={styles.sectionTitle}>Automation Speed Settings</Text>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sliders size={16} color={theme.colors.info} />
            <Text style={styles.cardTitle}>Personalization Speed</Text>
          </View>
          <Text style={styles.cardDesc}>
            Control the frequency of automated likes and scrolls. Safe mode is recommended for production.
          </Text>

          <View style={styles.speedButtonGroup}>
            {['safe', 'medium', 'fast'].map((speed) => (
              <TouchableOpacity
                key={speed}
                style={[
                  styles.speedBtn,
                  automationSpeed === speed && styles.speedBtnActive
                ]}
                onPress={() => setAutomationSpeed(speed)}
              >
                <Text style={[
                  styles.speedBtnText,
                  automationSpeed === speed && styles.speedBtnTextActive
                ]}>
                  {speed.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.speedHelper}>
            {automationSpeed === 'safe' && 'Safe: 5s delays. Perfect for passive long-running runs.'}
            {automationSpeed === 'medium' && 'Medium: 3s delays. Standard evaluation.'}
            {automationSpeed === 'fast' && 'Fast: 1.5s delays. Best for demonstrating the algorithm quickly.'}
          </Text>
        </View>

        {/* Security & Privacy */}
        <Text style={styles.sectionTitle}>Security & Privacy</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabelContainer}>
              <Text style={styles.settingName}>Stealth Browsing Mode</Text>
              <Text style={styles.settingDesc}>Randomizes scroll delays to emulate organic human reads.</Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleSwitch, stealthMode ? styles.switchOn : styles.switchOff]}
              onPress={() => setStealthMode(!stealthMode)}
            >
              <View style={[styles.switchKnob, stealthMode ? styles.knobOn : styles.knobOff]} />
            </TouchableOpacity>
          </View>

          <View style={styles.separator} />

          <View style={styles.settingRow}>
            <View style={styles.settingLabelContainer}>
              <Text style={styles.settingName}>Local-Only Session Storage</Text>
              <Text style={styles.settingDesc}>Session cookies are stored locally in AsyncStorage only.</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>SECURE</Text>
            </View>
          </View>
        </View>

        {/* HACKATHON ADDITION: Gemini API Credentials Configurator */}
        <Text style={styles.sectionTitle}>Gemini LLM Configuration</Text>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Key size={16} color="#A78BFA" />
            <Text style={styles.cardTitle}>Gemini Developer API Key</Text>
            {geminiApiKey ? (
              <View style={[styles.apiKeyBadge, styles.badgeActive]}>
                <Text style={styles.apiKeyBadgeText}>REAL LLM ACTIVE</Text>
              </View>
            ) : (
              <View style={[styles.apiKeyBadge, styles.badgeSim]}>
                <Text style={styles.apiKeyBadgeText}>LOCAL SIMULATION</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardDesc}>
            Provide your private Google Gemini Developer Key. This activates zero-shot LLM classifiers in sandbox playgrounds and semantic natural language compiling.
          </Text>

          <View style={styles.apiKeyInputWrapper}>
            <Key size={14} color={theme.colors.textMuted} style={styles.keyIconInput} />
            <TextInput
              style={styles.apiKeyInput}
              placeholder="AIzaSy..."
              placeholderTextColor={theme.colors.textMuted}
              value={geminiApiKey}
              onChangeText={setGeminiApiKey}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* 3. ORIGINAL Gemini Classification Playground */}
        <Text style={styles.sectionTitle}>AI Classifier Sandbox</Text>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sparkles size={16} color="#A78BFA" />
            <Text style={styles.cardTitle}>Gemini LLM Parser</Text>
          </View>
          <Text style={styles.cardDesc}>
            Type any custom social media caption below to observe categorization confidence and user alignment weights:
          </Text>

          <TextInput
            style={styles.captionInput}
            multiline
            numberOfLines={3}
            value={playgroundCaption}
            onChangeText={setPlaygroundCaption}
            placeholder="Type post caption..."
            placeholderTextColor={theme.colors.textMuted}
          />

          <TouchableOpacity style={styles.runClassifyBtn} onPress={runAIClassification} disabled={isRunningClassification}>
            {isRunningClassification ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Sparkles size={14} color="#FFFFFF" />
                <Text style={styles.runClassifyBtnText}>[ANALYZE CAPTION]</Text>
              </>
            )}
          </TouchableOpacity>

          {classificationResult && (
            <View style={styles.resultTerminal}>
              <View style={styles.terminalHeaderBar}>
                <View style={styles.terminalDotRed} />
                <View style={styles.terminalDotYellow} />
                <View style={styles.terminalDotGreen} />
                <Text style={styles.terminalHeaderTitle}>sandbox://classifier.json</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.terminalBodyScroll}>
                <Text style={styles.terminalText}>
                  {getTerminalJson()}
                </Text>
              </ScrollView>
            </View>
          )}

          {sandboxMessage ? (
            <Text style={styles.sandboxMsgText}>&gt; {sandboxMessage}</Text>
          ) : null}
        </View>

        {/* System Diagnostics */}
        <Text style={styles.sectionTitle}>System Info</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Platform Build</Text>
            <Text style={styles.infoValue}>v1.0.0 (Expo SDK 56)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Local Driver Status</Text>
            <Text style={styles.infoValue}>{cookies ? 'Playwright Ready' : 'Demo Simulated Only'}</Text>
          </View>
          
          <TouchableOpacity style={styles.resetBtn} onPress={onResetApp}>
            <LogOut size={16} color={theme.colors.error} />
            <Text style={styles.resetBtnText}>Sign Out Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.layout.padding.md,
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    ...theme.typography.h2,
    marginTop: 20,
    marginBottom: 16,
  },
  scrollList: {
    paddingBottom: 40,
    gap: 16,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
    gap: 16,
  },
  avatarLarge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.success,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  userInfo: {
    justifyContent: 'center',
  },
  usernameText: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  userTier: {
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
  },
  connectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instagramIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  profileHandle: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  profileStatusText: {
    color: theme.colors.success,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '600',
    marginTop: 1,
  },
  disconnectBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  disconnectBtnText: {
    color: theme.colors.error,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    padding: 10,
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  connectSubmitBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    paddingVertical: 10,
    borderRadius: theme.layout.borderRadius.sm,
    alignItems: 'center',
  },
  connectSubmitBtnText: {
    color: theme.colors.success,
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 11,
    marginBottom: 8,
    fontWeight: '600',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardTitle: {
    color: theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  syncIntervalLabel: {
    marginLeft: 'auto',
    color: theme.colors.success,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  cardDesc: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 16,
  },
  syncButtonGroup: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: theme.layout.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 3,
  },
  syncBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: theme.layout.borderRadius.sm - 2,
  },
  syncBtnActive: {
    backgroundColor: theme.colors.success,
  },
  syncBtnText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  syncBtnTextActive: {
    color: '#FFFFFF',
  },
  speedButtonGroup: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: theme.layout.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 3,
  },
  speedBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: theme.layout.borderRadius.sm - 2,
  },
  speedBtnActive: {
    backgroundColor: theme.colors.info,
  },
  speedBtnText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  speedBtnTextActive: {
    color: '#FFFFFF',
  },
  speedHelper: {
    color: theme.colors.textMuted,
    fontSize: 11,
    marginTop: 10,
    lineHeight: 14,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  settingName: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  settingDesc: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  toggleSwitch: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: {
    backgroundColor: theme.colors.success,
  },
  switchOff: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  switchKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  knobOn: {
    alignSelf: 'flex-end',
  },
  knobOff: {
    alignSelf: 'flex-start',
  },
  badge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderWidth: 1,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeText: {
    color: theme.colors.success,
    fontSize: 10,
    fontWeight: '800',
  },
  separator: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 14,
  },
  apiKeyBadge: {
    marginLeft: 'auto',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  badgeActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  badgeSim: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  apiKeyBadgeText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#A78BFA',
  },
  apiKeyInputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  keyIconInput: {
    position: 'absolute',
    left: 12,
    zIndex: 10,
  },
  apiKeyInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    paddingVertical: 12,
    paddingLeft: 36,
    paddingRight: 12,
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  captionInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'monospace',
    textAlignVertical: 'top',
    height: 70,
    marginBottom: 12,
  },
  runClassifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D28D9',
    borderRadius: theme.layout.borderRadius.sm,
    paddingVertical: 12,
    gap: 8,
    marginBottom: 16,
  },
  runClassifyBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  resultTerminal: {
    backgroundColor: '#030712',
    borderColor: '#1f2937',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  terminalHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0b0f19',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
  },
  terminalDotRed: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  terminalDotYellow: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
  },
  terminalDotGreen: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  terminalHeaderTitle: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontFamily: 'monospace',
    marginLeft: 6,
    fontWeight: '700',
  },
  terminalBodyScroll: {
    padding: 12,
  },
  terminalText: {
    color: '#38BDF8',
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 15,
  },
  sandboxMsgText: {
    color: '#10B981',
    fontFamily: 'monospace',
    fontSize: 10,
    marginTop: 8,
    paddingHorizontal: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  infoValue: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    paddingVertical: 12,
    marginTop: 8,
    gap: 8,
  },
  resetBtnText: {
    color: theme.colors.error,
    fontSize: 13,
    fontWeight: '700',
  }
});
