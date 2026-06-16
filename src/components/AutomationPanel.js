import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { theme } from '../styles/theme';
import { Play, Pause, Terminal, ArrowUpRight, ArrowDownRight, Eye, RefreshCw, Sliders, Instagram, ArrowRight } from './Icons';

export default function AutomationPanel({ 
  automationActive, 
  setAutomationActive, 
  logs, 
  currentPost, 
  automationSpeed,
  relevanceIndex,
  baselineRelevanceIndex,
  username,
  connectionState,
  syncInterval,
  triggerAISync,
  setActiveTab
}) {
  const flatListRef = useRef(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Auto-scroll terminal to bottom when new logs arrive
  useEffect(() => {
    if (flatListRef.current && logs.length > 0) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [logs]);

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      triggerAISync();
      setIsSyncing(false);
    }, 1500);
  };

  const renderLogItem = ({ item }) => {
    let icon = <Terminal size={12} color={theme.colors.textMuted} />;
    let textStyle = styles.logTextNormal;
    
    if (item.type === 'boost') {
      icon = <ArrowUpRight size={12} color={theme.colors.success} />;
      textStyle = styles.logTextBoost;
    } else if (item.type === 'mute') {
      icon = <ArrowDownRight size={12} color={theme.colors.error} />;
      textStyle = styles.logTextMute;
    }

    return (
      <View style={styles.logRow}>
        <Text style={styles.logTime}>{item.time}</Text>
        <View style={styles.logIcon}>{icon}</View>
        <Text style={[styles.logMsg, textStyle]} numberOfLines={2}>{item.message}</Text>
      </View>
    );
  };

  // Calculate percentage delta
  const delta = relevanceIndex - baselineRelevanceIndex;
  const isPositive = delta >= 0;
  const deltaString = `${isPositive ? '+' : ''}${delta.toFixed(1)}%`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Title */}
      <Text style={styles.title}>FeedFlow Console</Text>

      {/* 1. Monospace Telemetry HUD Card */}
      <View style={styles.hudCard}>
        <View style={styles.hudHeader}>
          <Text style={styles.hudSubTitle}>// FEED TUNING TELEMETRY</Text>
          <Text style={[styles.hudDeltaText, isPositive ? styles.deltaTextSuccess : styles.deltaTextError]}>
            [SYS DELTA: {deltaString}]
          </Text>
        </View>
        
        <View style={styles.scoreRow}>
          <Text style={styles.scoreText}>PRECISION INDEX:</Text>
          <Text style={styles.scoreValue}>{relevanceIndex.toFixed(1)}%</Text>
        </View>

        <Text style={styles.hudDesc}>
          Tuning precision matches the percentage relevance of your feed relative to boosted topics.
        </Text>

        <Text style={styles.dottedDivider}>...............................................................</Text>

        {/* System Service Toggles */}
        <View style={styles.serviceRow}>
          <View>
            <Text style={styles.serviceLabel}>Optimization Engine</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusIndicatorCircle, { backgroundColor: automationActive ? theme.colors.success : theme.colors.textMuted }]} />
              <Text style={[styles.statusText, automationActive ? styles.textActive : styles.textStandby]}>
                {automationActive ? 'RUNNING (ACTIVE)' : 'SUSPENDED (STANDBY)'}
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.engineBtn, automationActive ? styles.enginePause : styles.engineStart]}
            onPress={() => setAutomationActive(!automationActive)}
          >
            {automationActive ? (
              <Text style={styles.engineBtnTextPause}>[PAUSE AGENT]</Text>
            ) : (
              <Text style={styles.engineBtnTextStart}>[START AGENT]</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Instagram Node Widget */}
      <View style={styles.nodeCard}>
        <View style={styles.nodeLeft}>
          <View style={styles.nodeStatusContainer}>
            <Text style={styles.nodeStatusSymbol}>&gt;_</Text>
          </View>
          <View>
            <Text style={styles.nodeHandle}>instagram://@{username || 'guest_user'}</Text>
            <Text style={styles.nodeSyncText}>
              {connectionState === 'connected' ? 'Simulated Connection [ONLINE]' : 'Simulation [OFFLINE]'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.manageBtn} onPress={() => setActiveTab('connect')}>
          <Text style={styles.manageBtnText}>[CONFIG NODE]</Text>
        </TouchableOpacity>
      </View>

      {/* 3. Live Feed Personalizer View (Preserved) */}
      <Text style={styles.sectionLabel}>Live Feed Personalizer View</Text>
      <View style={styles.feedCard}>
        {currentPost && currentPost.type !== 'system' ? (
          <View style={styles.postContent}>
            <View style={styles.postHeader}>
              <View style={styles.avatarPlaceholder} />
              <View>
                <Text style={styles.postUser}>{currentPost.handle}</Text>
                <Text style={styles.postTopic}>Category: {currentPost.topic}</Text>
              </View>
              <View style={styles.evaluationTag}>
                <Eye size={12} color={theme.colors.textSecondary} />
                <Text style={styles.evalLabel}>Scanning</Text>
              </View>
            </View>

            <View style={[
              styles.gradientBlock,
              currentPost.type === 'boost' ? styles.blockBoost : styles.blockMute
            ]}>
              <Text style={styles.postTagText}>{currentPost.tag}</Text>
            </View>

            <View style={styles.postFooter}>
              <Text style={styles.captionText} numberOfLines={2}>
                <Text style={styles.boldHandle}>{currentPost.handle}</Text> Custom content personalization active. Training your Instagram feed tags...
              </Text>
            </View>

            <View style={[
              styles.decisiveOverlay,
              currentPost.type === 'boost' ? styles.overlayBoost : styles.overlayMute
            ]}>
              <Text style={styles.overlayText}>
                {currentPost.type === 'boost' ? 'BOOSTING FEED...' : 'MUTING FEED...'}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.emptyFeed}>
            <Terminal size={32} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyFeedText}>
              {automationActive 
                ? 'Listening to system streams...'
                : 'Click "Start Agent" to spin up the agent.'}
            </Text>
          </View>
        )}
      </View>

      {/* 4. Quick Tasks */}
      <Text style={styles.sectionLabel}>Quick Tasks</Text>
      <View style={styles.tasksRow}>
        <TouchableOpacity style={styles.taskCard} onPress={handleManualSync} disabled={isSyncing}>
          <View style={styles.taskIconCircleBlue}>
            {isSyncing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <RefreshCw size={18} color="#FFFFFF" />
            )}
          </View>
          <Text style={styles.taskTitle}>Trigger AI Sync</Text>
          <Text style={styles.taskDesc}>Score feed now</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.taskCard} onPress={() => setActiveTab('tuner')}>
          <View style={styles.taskIconCirclePurple}>
            <Sliders size={18} color="#FFFFFF" />
          </View>
          <Text style={styles.taskTitle}>Configure Topics</Text>
          <Text style={styles.taskDesc}>Adjust weights</Text>
        </TouchableOpacity>
      </View>

      {/* 5. System Activity Feed */}
      <View style={styles.terminalHeader}>
        <Text style={styles.sectionLabelInline}>System Activity</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={handleManualSync}>
          <RefreshCw size={12} color={theme.colors.textSecondary} />
          <Text style={styles.refreshBtnText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.terminalContainer}>
        <FlatList
          ref={flatListRef}
          data={logs}
          renderItem={renderLogItem}
          keyExtractor={item => item.id}
          style={styles.terminalBody}
          contentContainerStyle={styles.terminalContent}
          scrollEnabled={true}
          nestedScrollEnabled={true}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.layout.padding.md,
    paddingBottom: 40,
  },
  title: {
    color: theme.colors.textPrimary,
    ...theme.typography.h2,
    marginTop: 20,
    marginBottom: 16,
  },
  hudCard: {
    backgroundColor: 'rgba(20, 24, 35, 0.8)',
    borderColor: 'rgba(59, 130, 246, 0.25)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 16,
    boxShadow: '0 0 15px rgba(59, 130, 246, 0.05)',
  },
  hudHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  hudSubTitle: {
    color: '#3B82F6',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  hudDeltaText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  deltaTextSuccess: {
    color: theme.colors.success,
  },
  deltaTextError: {
    color: theme.colors.error,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
    gap: 8,
  },
  scoreText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  scoreValue: {
    color: theme.colors.textPrimary,
    fontSize: 26,
    fontFamily: 'monospace',
    fontWeight: '900',
  },
  hudDesc: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 12,
  },
  dottedDivider: {
    color: 'rgba(255,255,255,0.06)',
    fontSize: 11,
    lineHeight: 11,
    marginBottom: 14,
    textAlign: 'center',
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceLabel: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusIndicatorCircle: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  textActive: {
    color: theme.colors.success,
  },
  textStandby: {
    color: theme.colors.textMuted,
  },
  engineBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  enginePause: {
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  engineStart: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  engineBtnTextPause: {
    color: theme.colors.error,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  engineBtnTextStart: {
    color: theme.colors.success,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  nodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0c0f16',
    borderColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.sm,
    marginBottom: 20,
  },
  nodeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nodeStatusContainer: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  nodeStatusSymbol: {
    color: theme.colors.textSecondary,
    fontFamily: 'monospace',
    fontSize: 13,
    fontWeight: '800',
  },
  nodeHandle: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  nodeSyncText: {
    color: theme.colors.success,
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '600',
    marginTop: 1,
  },
  manageBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  manageBtnText: {
    color: theme.colors.info,
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  sectionLabel: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  sectionLabelInline: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  feedCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    height: 220,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  postContent: {
    flex: 1,
    padding: theme.layout.padding.sm,
    justifyContent: 'space-between',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  postUser: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  postTopic: {
    color: theme.colors.textMuted,
    fontSize: 10,
  },
  evaluationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    gap: 4,
  },
  evalLabel: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  gradientBlock: {
    height: 100,
    borderRadius: theme.layout.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  blockBoost: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  blockMute: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  postTagText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  postFooter: {
    paddingHorizontal: 2,
  },
  captionText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    lineHeight: 14,
  },
  boldHandle: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  decisiveOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    bottom: 8,
    borderRadius: theme.layout.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.9,
  },
  overlayBoost: {
    backgroundColor: 'rgba(4, 120, 87, 0.95)',
  },
  overlayMute: {
    backgroundColor: 'rgba(190, 18, 60, 0.95)',
  },
  overlayText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '950',
    letterSpacing: 1,
  },
  emptyFeed: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyFeedText: {
    color: theme.colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  tasksRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  taskCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    alignItems: 'center',
  },
  taskIconCircleBlue: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  taskIconCirclePurple: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  taskTitle: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  taskDesc: {
    color: theme.colors.textMuted,
    fontSize: 10,
  },
  terminalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  refreshBtnText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  terminalContainer: {
    backgroundColor: '#030712',
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: '#1f2937',
    height: 180,
    overflow: 'hidden',
  },
  terminalBody: {
    flex: 1,
  },
  terminalContent: {
    padding: 10,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  logTime: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontFamily: 'monospace',
    marginRight: 6,
  },
  logIcon: {
    marginRight: 6,
    marginTop: 1,
  },
  logMsg: {
    fontFamily: 'monospace',
    fontSize: 11,
    flex: 1,
    lineHeight: 14,
  },
  logTextNormal: {
    color: theme.colors.textSecondary,
  },
  logTextBoost: {
    color: theme.colors.success,
  },
  logTextMute: {
    color: theme.colors.error,
  },
});
