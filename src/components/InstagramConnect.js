import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../styles/theme';
import { Shield, Key, Instagram, CheckCircle2, AlertCircle, RefreshCw } from './Icons';

export default function InstagramConnect({ 
  username, 
  setUsername, 
  cookies, 
  setCookies, 
  connectionState, 
  setConnectionState, 
  lastSync, 
  setLastSync,
  isSimulationMode,
  setIsSimulationMode
}) {
  const [inputUser, setInputUser] = useState(username);
  const [inputCookies, setInputCookies] = useState(cookies);
  const [error, setError] = useState('');

  const handleConnect = () => {
    if (!inputUser.trim()) {
      setError('Please enter your Instagram username');
      return;
    }
    setError('');
    setConnectionState('connecting');

    // Simulate connecting
    setTimeout(() => {
      setUsername(inputUser);
      setCookies(inputCookies);
      setConnectionState('connected');
      setLastSync(new Date().toLocaleTimeString());
    }, 2000);
  };

  const handleDisconnect = () => {
    setConnectionState('disconnected');
    setUsername('');
    setCookies('');
    setInputUser('');
    setInputCookies('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Instagram Integration</Text>
      
      {/* Connection Status Banner */}
      <View style={[
        styles.statusBanner,
        connectionState === 'connected' && styles.bannerConnected,
        connectionState === 'connecting' && styles.bannerConnecting,
        connectionState === 'disconnected' && styles.bannerDisconnected
      ]}>
        <View style={styles.bannerLeft}>
          <Instagram size={20} color={
            connectionState === 'connected' ? theme.colors.success :
            connectionState === 'connecting' ? theme.colors.warning :
            theme.colors.textSecondary
          } />
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Status</Text>
            <Text style={styles.statusValue}>
              {connectionState === 'connected' && 'Connected'}
              {connectionState === 'connecting' && 'Connection In Progress...'}
              {connectionState === 'disconnected' && 'Disconnected'}
            </Text>
          </View>
        </View>
        
        {connectionState === 'connected' && (
          <CheckCircle2 size={22} color={theme.colors.success} />
        )}
        {connectionState === 'connecting' && (
          <ActivityIndicator size="small" color={theme.colors.warning} />
        )}
      </View>

      {connectionState !== 'connected' ? (
        <View style={styles.form}>
          <Text style={styles.formLabel}>Instagram Username</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="e.g. your.handle"
              placeholderTextColor={theme.colors.textMuted}
              value={inputUser}
              onChangeText={setInputUser}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.cookieSection}>
            <View style={styles.cookieHeader}>
              <Text style={styles.formLabel}>Session Cookies (Optional)</Text>
              <TouchableOpacity onPress={() => setError('Cookies allow the local browser engine to operate securely under your home IP address without triggering 2FA challenges.')}>
                <AlertCircle size={14} color={theme.colors.info} />
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrapper}>
              <Key size={16} color={theme.colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { paddingLeft: 36 }]}
                placeholder="Paste sessionid cookie for real automation"
                placeholderTextColor={theme.colors.textMuted}
                value={inputCookies}
                onChangeText={setInputCookies}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity 
            style={[styles.actionButton, styles.connectBtn]} 
            onPress={handleConnect}
            disabled={connectionState === 'connecting'}
          >
            <Text style={styles.btnText}>Link Instagram Account</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.connectedCard}>
          <Text style={styles.welcomeText}>Logged in as <Text style={styles.userHighlight}>@{username}</Text></Text>
          <Text style={styles.syncText}>Last Synchronized: <Text style={styles.syncTime}>{lastSync || 'Never'}</Text></Text>

          {/* Sync mode switcher */}
          <View style={styles.modeCard}>
            <View style={styles.modeTextContainer}>
              <Text style={styles.modeTitle}>Sandbox / Simulation Mode</Text>
              <Text style={styles.modeDesc}>Uses telemetry visuals to demonstrate logic safely in the UI.</Text>
            </View>
            <TouchableOpacity 
              style={[styles.toggleSwitch, isSimulationMode ? styles.switchOn : styles.switchOff]}
              onPress={() => setIsSimulationMode(!isSimulationMode)}
            >
              <View style={[styles.switchKnob, isSimulationMode ? styles.knobOn : styles.knobOff]} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.actionButton, styles.disconnectBtn]} onPress={handleDisconnect}>
            <Text style={styles.disconnectBtnText}>Disconnect Account</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Safety Notice */}
      <View style={styles.safetyBox}>
        <Shield size={16} color={theme.colors.textSecondary} />
        <Text style={styles.safetyText}>
          FeedFlow complies with Instagram terms by utilizing client-side browsing routines mimicking real human behavior.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.layout.padding.md,
    backgroundColor: theme.colors.background,
  },
  title: {
    color: theme.colors.textPrimary,
    ...theme.typography.h2,
    marginTop: 20,
    marginBottom: 16,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.layout.padding.md,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    marginBottom: 20,
  },
  bannerDisconnected: {
    backgroundColor: 'rgba(148, 163, 184, 0.05)',
    borderColor: theme.colors.border,
  },
  bannerConnecting: {
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  bannerConnected: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusInfo: {
    justifyContent: 'center',
  },
  statusLabel: {
    color: theme.colors.textMuted,
    fontSize: 11,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  statusValue: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  form: {
    gap: 12,
  },
  formLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  cookieSection: {
    marginTop: 8,
  },
  cookieHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.layout.borderRadius.sm,
    padding: 12,
    color: theme.colors.textPrimary,
    fontSize: 14,
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: theme.layout.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  connectBtn: {
    backgroundColor: theme.colors.success,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    fontWeight: '600',
  },
  connectedCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.layout.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.layout.padding.md,
    gap: 12,
  },
  welcomeText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  userHighlight: {
    fontWeight: '800',
    color: theme.colors.success,
  },
  syncText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  syncTime: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  modeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: theme.layout.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
    marginTop: 8,
  },
  modeTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  modeTitle: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  modeDesc: {
    color: theme.colors.textMuted,
    fontSize: 11,
    lineHeight: 14,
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
  disconnectBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    marginTop: 8,
  },
  disconnectBtnText: {
    color: theme.colors.error,
    fontWeight: '700',
    fontSize: 14,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 30,
    paddingHorizontal: 8,
  },
  safetyText: {
    color: theme.colors.textMuted,
    fontSize: 11,
    lineHeight: 15,
    flex: 1,
  }
});
