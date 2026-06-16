import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { theme } from '../styles/theme';
import { TOPICS } from '../utils/simulation';
import { ArrowUp, ArrowDown, EyeOff, Sparkles, AlertCircle } from './Icons';

export default function Preferences({ 
  boostedTags, 
  setBoostedTags, 
  mutedTags, 
  setMutedTags,
  customRules,
  setCustomRules,
  geminiApiKey,
  customTopics = [],
  setCustomTopics
}) {
  const [newTopicName, setNewTopicName] = useState('');
  const topicsList = [...Object.keys(TOPICS), ...customTopics];
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileMessage, setCompileMessage] = useState('');

  const handleRemoveCustomTopic = (topic) => {
    setCustomTopics(prev => prev.filter(t => t !== topic));
    setBoostedTags(prev => prev.filter(t => t !== topic));
    setMutedTags(prev => prev.filter(t => t !== topic));
  };

  const handleAddCustomTopic = () => {
    const cleanTopic = newTopicName.trim();
    if (!cleanTopic) return;
    if (TOPICS[cleanTopic] || customTopics.includes(cleanTopic)) {
      setCompileMessage(`Topic "${cleanTopic}" already exists!`);
      return;
    }
    setCustomTopics([...customTopics, cleanTopic]);
    setNewTopicName('');
    setCompileMessage(`Custom topic "${cleanTopic}" added!`);
  };

  const getTopicState = (topic) => {
    if (boostedTags.includes(topic)) return 'boost';
    if (mutedTags.includes(topic)) return 'mute';
    return 'neutral';
  };

  const handleToggleState = (topic, state) => {
    const cleanBoosted = boostedTags.filter(t => t !== topic);
    const cleanMuted = mutedTags.filter(t => t !== topic);

    if (state === 'boost') {
      setBoostedTags([...cleanBoosted, topic]);
      setMutedTags(cleanMuted);
    } else if (state === 'mute') {
      setMutedTags([...cleanMuted, topic]);
      setBoostedTags(cleanBoosted);
    } else {
      setBoostedTags(cleanBoosted);
      setMutedTags(cleanMuted);
    }
  };

  const handleCompileRules = () => {
    if (!customRules.trim()) return;
    setIsCompiling(true);
    setCompileMessage('');

    if (geminiApiKey) {
      const prompt = `You are a system preferences compiler. Analyze this user instruction for prioritizing their social media feed:
"${customRules}"

Classify which of these topics should be BOOSTED (interested in) and which should be MUTED (filtered out/disliked):
Artificial Intelligence, Technology, Startups, Business, Finance, Fitness, Health, Education, Travel, Gaming.

Output your response as a valid JSON object with the following schema:
{
  "boosted": ["Topic1", "Topic2"],
  "muted": ["Topic3", "Topic4"]
}
If a topic is not mentioned or neutral, do not include it. Do not write markdown tags or other commentary.`;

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
          
          if (parsed.boosted) {
            setBoostedTags(parsed.boosted.filter(t => topicsList.includes(t)));
          }
          if (parsed.muted) {
            setMutedTags(parsed.muted.filter(t => topicsList.includes(t)));
          }
          setCompileMessage('Compiled successfully via Gemini LLM!');
        } catch (e) {
          console.error(e);
          setCompileMessage('Error compiling. Running local parser instead.');
          runLocalCompiler();
        }
        setIsCompiling(false);
      })
      .catch(err => {
        console.error(err);
        setCompileMessage('Network error. Running local parser instead.');
        runLocalCompiler();
        setIsCompiling(false);
      });
    } else {
      setTimeout(() => {
        runLocalCompiler();
        setCompileMessage('Compiled successfully (Local Parser Mode)');
        setIsCompiling(false);
      }, 1000);
    }
  };

  const runLocalCompiler = () => {
    const text = customRules.toLowerCase();
    const newBoosted = [];
    const newMuted = [];

    topicsList.forEach(topic => {
      const lowerTopic = topic.toLowerCase();
      let hasMatch = text.includes(lowerTopic);
      
      // Fallback synonyms
      if (topic === 'Artificial Intelligence' && (text.includes('ai') || text.includes('llm') || text.includes('machine learning'))) {
        hasMatch = true;
      }
      if (topic === 'Startups' && (text.includes('founder') || text.includes('saas') || text.includes('venture capital'))) {
        hasMatch = true;
      }

      if (hasMatch) {
        const index = text.indexOf(lowerTopic);
        const prefix = text.substring(Math.max(0, index - 35), index);
        
        if (prefix.includes('mute') || prefix.includes('suppress') || prefix.includes('block') || prefix.includes('filter') || prefix.includes('hide') || prefix.includes('avoid') || prefix.includes('dont want') || prefix.includes('no ') || prefix.includes('stop')) {
          newMuted.push(topic);
        } else {
          newBoosted.push(topic);
        }
      }
    });

    if (newBoosted.length > 0) setBoostedTags(newBoosted);
    if (newMuted.length > 0) setMutedTags(newMuted);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Content Tuner</Text>
        <Text style={styles.subtitle}>
          Define what the automation engine should target. Unselected topics will be ignored entirely.
        </Text>
      </View>
 
      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {topicsList.map((topic) => {
          const state = getTopicState(topic);
          const isCustom = !TOPICS[topic];
          const mockInfo = TOPICS[topic] || { tags: [`#${topic.toLowerCase().replace(/\s+/g, '')}`, '#custom'] };
          
          return (
            <View key={topic} style={[
              styles.topicCard,
              state === 'boost' && styles.cardBoosted,
              state === 'mute' && styles.cardMuted
            ]}>
              <View style={styles.topicInfo}>
                <View style={styles.topicHeaderRow}>
                  <Text style={styles.topicName}>{topic}</Text>
                  {isCustom && (
                    <TouchableOpacity 
                      onPress={() => handleRemoveCustomTopic(topic)}
                      style={styles.removeBadge}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.removeBadgeText}>REMOVE</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.topicTags}>{mockInfo.tags.slice(0, 3).join(' ')}</Text>
              </View>
              
              <View style={styles.buttonGroup}>
                {/* Mute Button */}
                <TouchableOpacity
                  style={[
                    styles.stateButton,
                    styles.btnMute,
                    state === 'mute' && styles.btnMuteActive
                  ]}
                  onPress={() => handleToggleState(topic, state === 'mute' ? 'neutral' : 'mute')}
                  activeOpacity={0.7}
                >
                  <ArrowDown size={14} color={state === 'mute' ? '#FFFFFF' : theme.colors.error} />
                  <Text style={[styles.btnText, state === 'mute' && styles.activeText]}>Mute</Text>
                </TouchableOpacity>

                {/* Neutral Button */}
                <TouchableOpacity
                  style={[
                    styles.stateButton,
                    styles.btnNeutral,
                    state === 'neutral' && styles.btnNeutralActive
                  ]}
                  onPress={() => handleToggleState(topic, 'neutral')}
                  activeOpacity={0.7}
                >
                  <EyeOff size={14} color={state === 'neutral' ? '#FFFFFF' : theme.colors.textMuted} />
                  <Text style={[styles.btnText, state === 'neutral' && styles.activeText]}>Skip</Text>
                </TouchableOpacity>

                {/* Boost Button */}
                <TouchableOpacity
                  style={[
                    styles.stateButton,
                    styles.btnBoost,
                    state === 'boost' && styles.btnBoostActive
                  ]}
                  onPress={() => handleToggleState(topic, state === 'boost' ? 'neutral' : 'boost')}
                  activeOpacity={0.7}
                >
                  <ArrowUp size={14} color={state === 'boost' ? '#FFFFFF' : theme.colors.success} />
                  <Text style={[styles.btnText, state === 'boost' && styles.activeText]}>Boost</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
        
        {boostedTags.length === 0 && mutedTags.length === 0 && (
          <View style={styles.warningBox}>
            <AlertCircle size={18} color={theme.colors.warning} />
            <Text style={styles.warningText}>
              Please boost or mute at least one topic. Otherwise the personalizer will remain on standby.
            </Text>
          </View>
        )}

        {/* AI Natural Language Compiler */}
        <Text style={styles.sectionLabel}>AI Natural Language Rules</Text>
        <View style={styles.aiCompilerCard}>
          <View style={styles.cardHeader}>
            <Sparkles size={16} color="#A78BFA" />
            <Text style={styles.cardTitle}>Prompt-Based Tuner Compiler</Text>
          </View>
          <Text style={styles.cardDesc}>
            Instruct the personalizer in plain English. The model will automatically compile it and toggle Boost/Mute values above.
          </Text>

          <TextInput
            style={styles.ruleInput}
            multiline
            numberOfLines={3}
            value={customRules}
            onChangeText={setCustomRules}
            placeholder="e.g., Suppress gaming and fitness posts. Prioritize startups, artificial intelligence, and tech news."
            placeholderTextColor={theme.colors.textMuted}
          />

          <TouchableOpacity style={styles.compileBtn} onPress={handleCompileRules} disabled={isCompiling}>
            {isCompiling ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Sparkles size={14} color="#FFFFFF" />
                <Text style={styles.compileBtnText}>[COMPILE AI FILTERS]</Text>
              </>
            )}
          </TouchableOpacity>

          {compileMessage ? (
            <View style={styles.terminalMessage}>
              <Text style={styles.terminalMessageText}>&gt; {compileMessage}</Text>
            </View>
          ) : null}
        </View>

        {/* Custom Preference Creator */}
        <Text style={styles.sectionLabel}>Custom Preference Builder</Text>
        <View style={styles.customTopicCard}>
          <View style={styles.cardHeader}>
            <Sparkles size={16} color="#3B82F6" />
            <Text style={styles.cardTitle}>Add User-Defined Preference</Text>
          </View>
          <Text style={styles.cardDesc}>
            Type any custom interest topic you want to personalize in your feed and add it to the tuner selection.
          </Text>

          <View style={styles.addTopicRow}>
            <TextInput
              style={styles.topicInput}
              value={newTopicName}
              onChangeText={setNewTopicName}
              placeholder="e.g. Cooking, Space, Indie Games"
              placeholderTextColor={theme.colors.textMuted}
            />
            <TouchableOpacity style={styles.addTopicBtn} onPress={handleAddCustomTopic}>
              <Text style={styles.addTopicBtnText}>[ADD TOPIC]</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.layout.padding.md,
    backgroundColor: theme.colors.background,
  },
  header: {
    marginTop: 20,
    marginBottom: 16,
  },
  title: {
    color: theme.colors.textPrimary,
    ...theme.typography.h2,
    marginBottom: 6,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    ...theme.typography.body,
    fontSize: 13,
  },
  scrollList: {
    paddingBottom: 40,
    gap: 12,
  },
  topicCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardBoosted: {
    borderColor: `${theme.colors.success}33`,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  cardMuted: {
    borderColor: `${theme.colors.error}33`,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  topicInfo: {
    flex: 1,
    marginRight: 10,
  },
  topicHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  topicName: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  removeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  removeBadgeText: {
    color: theme.colors.error,
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  topicTags: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  stateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: theme.layout.borderRadius.sm,
    borderWidth: 1,
    gap: 4,
  },
  btnMute: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  btnMuteActive: {
    backgroundColor: theme.colors.error,
    borderColor: theme.colors.error,
  },
  btnNeutral: {
    backgroundColor: 'rgba(100, 116, 139, 0.08)',
    borderColor: 'rgba(100, 116, 139, 0.2)',
  },
  btnNeutralActive: {
    backgroundColor: theme.colors.textMuted,
    borderColor: theme.colors.textMuted,
  },
  btnBoost: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  btnBoostActive: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.success,
  },
  btnText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  activeText: {
    color: '#FFFFFF',
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    gap: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  warningText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  sectionLabel: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginTop: 14,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  aiCompilerCard: {
    backgroundColor: 'rgba(20, 24, 35, 0.7)',
    borderColor: 'rgba(139, 92, 246, 0.25)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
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
  ruleInput: {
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
  compileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D28D9',
    borderRadius: theme.layout.borderRadius.sm,
    paddingVertical: 12,
    gap: 8,
  },
  compileBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  terminalMessage: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginTop: 12,
  },
  terminalMessageText: {
    color: '#10B981',
    fontFamily: 'monospace',
    fontSize: 11,
  },
  customTopicCard: {
    backgroundColor: 'rgba(20, 24, 35, 0.7)',
    borderColor: 'rgba(59, 130, 246, 0.25)',
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.md,
    padding: theme.layout.padding.md,
    boxShadow: '0 0 15px rgba(59, 130, 246, 0.03)',
  },
  addTopicRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  topicInput: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'monospace',
    height: 40,
  },
  addTopicBtn: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: theme.layout.borderRadius.sm,
    paddingHorizontal: 16,
  },
  addTopicBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
  }
});
