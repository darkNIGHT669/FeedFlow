import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../styles/theme';
import { Clock, CheckCircle2, TrendingUp, ShieldAlert, Sparkles, BarChart2, Info } from './Icons';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, Line as SvgLine } from 'react-native-svg';

export default function AnalyticsView({ 
  relevanceIndex, 
  completedActions, 
  secondsSaved, 
  automationActive, 
  lastSync,
  boostedCount,
  mutedCount,
  postScores,
  ingestionCounts,
  weekdayScores,
  boostedTags,
  mutedTags,
  baselineRelevanceIndex,
  historicalIndexSeries,
  setHistoricalIndexSeries,
  aiAuditReport,
  setAiAuditReport,
  geminiApiKey
}) {
  const [selectedDot, setSelectedDot] = useState(14);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditMessage, setAuditMessage] = useState('');

  const relevance = relevanceIndex.toFixed(1);
  const minutesSaved = Math.round(secondsSaved / 60);

  // Compute percentage of boosted vs muted actions
  const totalActions = boostedCount + mutedCount;
  const boostPct = totalActions > 0 ? Math.round((boostedCount / totalActions) * 100) : 50;
  const mutePct = totalActions > 0 ? Math.round((mutedCount / totalActions) * 100) : 50;

  // Calculate delta
  const delta = relevanceIndex - baselineRelevanceIndex;
  const isPositive = delta >= 0;
  const deltaString = `${isPositive ? '+' : ''}${delta.toFixed(1)}%`;

  // Max value for progress bars
  const maxIngestionCount = Math.max(...Object.values(ingestionCounts), 1);

  // Dynamic client-side audit generator (fallback)
  const runLocalAudit = () => {
    const boostedText = boostedTags.length > 0 ? boostedTags.join(', ') : 'None';
    const mutedText = mutedTags.length > 0 ? mutedTags.join(', ') : 'None';
    
    return `Tuning telemetry indicates that your personalizer is successfully training. Your current Precision Index is active at ${relevanceIndex.toFixed(1)}%, representing a delta change of ${deltaString} since session startup. We have registered positive engagement nodes matching your boosted topics (${boostedText}). Negative signals were targeted to mute ${mutedText} content streams. We recommend keeping the engine running in safe speed modes to stabilize algorithm parameters.`;
  };

  // Run AI Diagnostic Audit via Gemini REST
  const handleRunAudit = () => {
    setIsAuditing(true);
    setAuditMessage('');

    if (geminiApiKey) {
      const prompt = `You are an AI social media personalization auditor. Write a professional diagnostic audit report summarizing the user's feed training performance.

Active Boosted Topics: ${boostedTags.length > 0 ? boostedTags.join(', ') : 'None'}
Active Muted Topics: ${mutedTags.length > 0 ? mutedTags.join(', ') : 'None'}
Current Personalization Index: ${relevanceIndex.toFixed(1)}%
Completed Actions count: ${completedActions}
Time Saved: ${minutesSaved} minutes
Ingestion counts per topic: ${JSON.stringify(ingestionCounts)}

Write a concise, 3-4 sentence analytical summary analyzing their feed state, highlighting any potential surges or filter achievements, and giving them tactical advice on how to improve feed quality. Use professional system jargon (e.g. 'telemetry metrics', 'weight vector', 'algorithmic feedback'). Do not write markdown tags or headers.`;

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
          setAiAuditReport(rawText.trim());
          setAuditMessage('Audit report generated via Gemini LLM!');
        } catch (e) {
          console.error(e);
          setAiAuditReport(runLocalAudit());
          setAuditMessage('Audit parsed locally (Gemini response error).');
        }
        setIsAuditing(false);
      })
      .catch(err => {
        console.error(err);
        setAiAuditReport(runLocalAudit());
        setAuditMessage('Audit parsed locally (Connection error).');
        setIsAuditing(false);
      });
    } else {
      setTimeout(() => {
        setAiAuditReport(runLocalAudit());
        setAuditMessage('Audit generated (Local Simulation Mode - No API Key set)');
        setIsAuditing(false);
      }, 1200);
    }
  };

  // SVG Line Chart plotting calculations
  const svgWidth = 340;
  const svgHeight = 120;
  const paddingX = 20;
  const paddingY = 15;
  const chartWidth = svgWidth - paddingX * 2; // 300
  const chartHeight = svgHeight - paddingY * 2; // 90

  // Build SVG path
  const buildSvgPath = () => {
    if (historicalIndexSeries.length === 0) return '';
    let path = '';
    historicalIndexSeries.forEach((score, index) => {
      const x = paddingX + index * (chartWidth / (historicalIndexSeries.length - 1));
      const y = (svgHeight - paddingY) - (score / 100) * chartHeight;
      if (index === 0) {
        path += `M ${x} ${y}`;
      } else {
        path += ` L ${x} ${y}`;
      }
    });
    return path;
  };

  const buildSvgAreaPath = () => {
    if (historicalIndexSeries.length === 0) return '';
    const linePath = buildSvgPath();
    const lastX = paddingX + (historicalIndexSeries.length - 1) * (chartWidth / (historicalIndexSeries.length - 1));
    const firstX = paddingX;
    const baseY = svgHeight - paddingY;
    return `${linePath} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const linePathD = buildSvgPath();
  const areaPathD = buildSvgAreaPath();

  // Get last node coordinates
  const lastScore = historicalIndexSeries[historicalIndexSeries.length - 1] || 50;
  const lastX = paddingX + (historicalIndexSeries.length - 1) * (chartWidth / (historicalIndexSeries.length - 1));
  const lastY = (svgHeight - paddingY) - (lastScore / 100) * chartHeight;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>System Analytics</Text>

      {/* Main Dial Card */}
      <View style={styles.dialCard}>
        <View style={styles.dialHeader}>
          <Text style={styles.dialLabel}>Feed Relevance Index</Text>
          <Text style={[styles.deltaTextMonospace, isPositive ? styles.deltaTextSuccess : styles.deltaTextError]}>
            [SYS DELTA: {deltaString}]
          </Text>
        </View>
        <Text style={styles.dialValue}>{relevance}%</Text>
        <Text style={styles.dialSubtext}>Your Instagram algorithm is training</Text>
        
        {/* Progress Bar with glowing outline */}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${relevanceIndex}%` }]} />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <TrendingUp size={18} color={theme.colors.success} style={styles.statIcon} />
          <Text style={styles.statLabel}>Completed Actions</Text>
          <Text style={styles.statValue}>{completedActions}</Text>
        </View>

        <View style={styles.statBox}>
          <Clock size={18} color={theme.colors.info} style={styles.statIcon} />
          <Text style={styles.statLabel}>Time Saved</Text>
          <Text style={styles.statValue}>{minutesSaved}m</Text>
        </View>
      </View>

      {/* Action Ratio Visualizer */}
      <View style={styles.ratioCard}>
        <Text style={styles.ratioTitle}>Interaction Mix</Text>
        
        <View style={styles.ratioBarContainer}>
          <View style={[styles.ratioBarSegment, { width: `${boostPct}%`, backgroundColor: theme.colors.success }]} />
          <View style={[styles.ratioBarSegment, { width: `${mutePct}%`, backgroundColor: theme.colors.error }]} />
        </View>

        <View style={styles.ratioLabels}>
          <View style={styles.ratioLabelItem}>
            <View style={[styles.dot, { backgroundColor: theme.colors.success }]} />
            <Text style={styles.ratioText}>Boosted ({boostedCount})</Text>
          </View>
          <View style={styles.ratioLabelItem}>
            <View style={[styles.dot, { backgroundColor: theme.colors.error }]} />
            <Text style={styles.ratioText}>Muted ({mutedCount})</Text>
          </View>
        </View>
      </View>

      {/* ORIGINAL 1. Post Score Dot Matrix HUD */}
      <Text style={styles.sectionLabel}>Post Diagnostic Grid</Text>
      <View style={styles.hudCard}>
        <Text style={styles.hudHeaderTitle}>// CHRONOLOGICAL SCORE STREAM (P1 - P15)</Text>
        
        <View style={styles.dotMatrix}>
          {postScores.map((score, index) => {
            let glowColor = theme.colors.success;
            if (score < 40) glowColor = theme.colors.error;
            else if (score < 70) glowColor = theme.colors.info;
            
            const isSelected = selectedDot === index;
            
            return (
              <TouchableOpacity 
                key={`matrix-dot-${index}`}
                style={[
                  styles.matrixCol,
                  isSelected && styles.matrixColSelected
                ]}
                onPress={() => setSelectedDot(index)}
              >
                <Text style={styles.matrixColLabel}>P{index + 1}</Text>
                <View style={[
                  styles.matrixDot, 
                  { backgroundColor: glowColor },
                  isSelected && { shadowColor: glowColor, shadowRadius: 8, elevation: 5, borderWidth: 1.5, borderColor: '#FFFFFF' }
                ]} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected dot detail readout */}
        <View style={styles.terminalReadout}>
          <Text style={styles.readoutText}>
            &gt; Selected Node: P{selectedDot + 1} | Score: {postScores[selectedDot]}% | Status: {
              postScores[selectedDot] >= 80 ? 'HIGH_ALIGNMENT (BOOSTED)' :
              postScores[selectedDot] >= 40 ? 'MEDIUM_ALIGNMENT (NEUTRAL)' : 'LOW_ALIGNMENT (MUTED)'
            }
          </Text>
        </View>
      </View>

      {/* ORIGINAL 2. Tuner Diagnostics logs */}
      <Text style={styles.sectionLabel}>Tuner Diagnostics</Text>
      <View style={styles.diagnosticsContainer}>
        <View style={styles.diagRow}>
          <Text style={styles.diagTagSuccess}>[SYS_OK]</Text>
          <Text style={styles.diagText}>
            Personalization alignment delta increased by {delta.toFixed(1)}% this session.
          </Text>
        </View>
        
        <View style={styles.diagRow}>
          <Text style={styles.diagTagFilter}>[FILTER]</Text>
          <Text style={styles.diagText}>
            Muted tags successfully blocked {mutedCount} matching posts in background feeds.
          </Text>
        </View>

        {mutedTags.length > 0 && (
          <View style={styles.diagRow}>
            <Text style={styles.diagTagWarning}>[ALERT]</Text>
            <Text style={styles.diagText}>
              Surges detected for keyword "{mutedTags[0]}". Adjust weights in Tuner to optimize suppression.
            </Text>
          </View>
        )}
      </View>

      {/* ORIGINAL 3. Content Ingestion Breakdown */}
      <Text style={styles.sectionLabel}>Content Ingestion Breakdown</Text>
      <View style={styles.ingestionCard}>
        {Object.entries(ingestionCounts)
          .filter(([_, count]) => count > 0)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([topic, count]) => {
            const progressPct = (count / maxIngestionCount) * 100;
            return (
              <View key={topic} style={styles.ingestionRow}>
                <View style={styles.ingestionLabels}>
                  <Text style={styles.ingestionTopic}>&gt; {topic}</Text>
                  <Text style={styles.ingestionCount}>{count} post(s)</Text>
                </View>
                <View style={styles.ingestionBarBg}>
                  <View style={[styles.ingestionBarFill, { width: `${progressPct}%` }]} />
                </View>
              </View>
            );
          })}
        {Object.values(ingestionCounts).reduce((a, b) => a + b, 0) === 0 && (
          <Text style={styles.emptyIngestionText}>Waiting for automation streams to run...</Text>
        )}
      </View>

      {/* HACKATHON ADDITION: Interactive Telemetry SVG Line Chart */}
      <Text style={styles.sectionLabel}>Historical Telemetry index</Text>
      <View style={styles.chartCard}>
        <Text style={styles.hudHeaderTitle}>// PERSONALIZATION RATE INDEX TRENDS</Text>
        
        <View style={styles.svgWrapper}>
          <Svg width={svgWidth} height={svgHeight} style={styles.svgElement}>
            <Defs>
              <LinearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#3B82F6" stopOpacity="0.4" />
                <Stop offset="1" stopColor="#3B82F6" stopOpacity="0.0" />
              </LinearGradient>
            </Defs>

            {/* Gridlines */}
            <SvgLine x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <SvgLine x1={paddingX} y1={paddingY + chartHeight * 0.5} x2={svgWidth - paddingX} y2={paddingY + chartHeight * 0.5} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <SvgLine x1={paddingX} y1={svgHeight - paddingY} x2={svgWidth - paddingX} y2={svgHeight - paddingY} stroke="rgba(255,255,255,0.07)" strokeWidth="1.5" />

            {/* Area path */}
            {areaPathD ? (
              <Path d={areaPathD} fill="url(#gradientArea)" />
            ) : null}

            {/* Line path */}
            {linePathD ? (
              <Path d={linePathD} fill="none" stroke="#3B82F6" strokeWidth="2.5" />
            ) : null}

            {/* Glow node */}
            {historicalIndexSeries.length > 0 && (
              <Circle cx={lastX} cy={lastY} r="5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.5" />
            )}
          </Svg>
        </View>
        <Text style={styles.graphDesc}>Calculated personalization score trends over the last 10 sweeps.</Text>
      </View>

      {/* HACKATHON ADDITION: AI Diagnostic Audit Report */}
      <Text style={styles.sectionLabel}>AI Diagnostics Audit</Text>
      <View style={styles.auditCard}>
        <View style={styles.cardHeader}>
          <Sparkles size={16} color="#A78BFA" />
          <Text style={styles.cardTitle}>Algorithmic Feed Audit</Text>
        </View>
        <Text style={styles.cardDesc}>
          Audit training vectors, completed sequences, and muted parameters. Click compile to analyze via Gemini.
        </Text>

        <TouchableOpacity style={styles.auditBtn} onPress={handleRunAudit} disabled={isAuditing}>
          {isAuditing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Sparkles size={14} color="#FFFFFF" />
              <Text style={styles.auditBtnText}>[RUN AI FEED AUDIT]</Text>
            </>
          )}
        </TouchableOpacity>

        {aiAuditReport ? (
          <View style={styles.auditReportBox}>
            <Text style={styles.auditReportText}>
              &gt; {aiAuditReport}
            </Text>
          </View>
        ) : null}

        {auditMessage ? (
          <Text style={styles.auditMsgText}>&gt; {auditMessage}</Text>
        ) : null}
      </View>

      {/* Status Footer */}
      <View style={styles.footerStatus}>
        <View style={[styles.statusIndicator, { backgroundColor: automationActive ? theme.colors.success : theme.colors.textMuted }]} />
        <Text style={styles.footerStatusText}>
          {automationActive 
            ? 'Personalization Agent Active (Processing)' 
            : 'Personalization Standby (Idle)'}
        </Text>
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
  dialCard: {
    ...theme.glassmorphism,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md + 2,
    alignItems: 'center',
    marginBottom: 16,
  },
  dialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  dialLabel: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deltaTextMonospace: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  deltaTextSuccess: {
    color: theme.colors.success,
  },
  deltaTextError: {
    color: theme.colors.error,
  },
  dialValue: {
    color: theme.colors.textPrimary,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: -1,
  },
  dialSubtext: {
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  progressBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.success,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
  },
  statIcon: {
    marginBottom: 10,
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    color: theme.colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  ratioCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
    marginBottom: 20,
  },
  ratioTitle: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  ratioBarContainer: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  ratioBarSegment: {
    height: '100%',
  },
  ratioLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  ratioLabelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ratioText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  sectionLabel: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  hudCard: {
    backgroundColor: 'rgba(20, 24, 35, 0.8)',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 20,
  },
  hudHeaderTitle: {
    color: '#3B82F6',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    marginBottom: 14,
  },
  dotMatrix: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 4,
    marginBottom: 14,
  },
  matrixCol: {
    alignItems: 'center',
    gap: 6,
    padding: 2,
    borderRadius: 4,
  },
  matrixColSelected: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  matrixColLabel: {
    color: theme.colors.textMuted,
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  matrixDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  terminalReadout: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
  },
  readoutText: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: 'monospace',
    lineHeight: 14,
  },
  diagnosticsContainer: {
    backgroundColor: '#0c1017',
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 20,
    gap: 12,
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  diagTagSuccess: {
    color: theme.colors.success,
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '800',
    width: 66,
  },
  diagTagFilter: {
    color: theme.colors.info,
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '800',
    width: 66,
  },
  diagTagWarning: {
    color: theme.colors.warning,
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '800',
    width: 66,
  },
  diagText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    flex: 1,
    lineHeight: 15,
  },
  ingestionCard: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 20,
    gap: 12,
  },
  ingestionRow: {
    width: '100%',
  },
  ingestionLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  ingestionTopic: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  ingestionCount: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  ingestionBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  ingestionBarFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  emptyIngestionText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 12,
  },
  chartCard: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 20,
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    paddingVertical: 10,
  },
  svgElement: {
    overflow: 'hidden',
  },
  graphDesc: {
    color: theme.colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
  auditCard: {
    backgroundColor: 'rgba(20, 24, 35, 0.7)',
    borderColor: 'rgba(139, 92, 246, 0.25)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    marginBottom: 20,
    boxShadow: '0 0 15px rgba(139, 92, 246, 0.03)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardTitle: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  cardDesc: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  auditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D28D9',
    borderRadius: theme.layout.borderRadius.sm,
    paddingVertical: 12,
    gap: 8,
  },
  auditBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  auditReportBox: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginTop: 12,
  },
  auditReportText: {
    color: '#A78BFA',
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
  auditMsgText: {
    color: '#10B981',
    fontFamily: 'monospace',
    fontSize: 10,
    marginTop: 8,
    paddingHorizontal: 2,
  },
  footerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 10,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footerStatusText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  }
});
