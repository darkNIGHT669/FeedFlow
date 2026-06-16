import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { theme } from '../styles/theme';
import { Sparkles, Instagram, Sliders, ArrowRight } from './Icons';

const { width } = Dimensions.get('window');

export default function Onboarding({ onComplete }) {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      title: 'Take Control of Your Feed',
      subtitle: 'Most social feeds are optimized to keep you scrolling, not to add value. FeedFlow lets you train the algorithm on your terms.',
      icon: Sparkles,
      color: theme.colors.success,
    },
    {
      title: 'Target and Filter Content',
      subtitle: 'Boost tags you want to see more of (like Artificial Intelligence) and mute noise you want to avoid. The bot does the training for you.',
      icon: Sliders,
      color: theme.colors.info,
    },
    {
      title: 'Connect Securely',
      subtitle: 'Connect your Instagram username and run the personalization agent locally using your active browser session. 100% secure, 0% risk.',
      icon: Instagram,
      color: theme.colors.accent,
    }
  ];

  const handleNext = () => {
    if (slide < slides.length - 1) {
      setSlide(slide + 1);
    } else {
      onComplete();
    }
  };

  const ActiveIcon = slides[slide].icon;

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>FF</Text>
        </View>
        <Text style={styles.brandName}>FeedFlow</Text>
      </View>

      {/* Main Slide Card */}
      <View style={styles.card}>
        <View style={[styles.iconWrapper, { backgroundColor: `${slides[slide].color}1A`, borderColor: `${slides[slide].color}33` }]}>
          <ActiveIcon size={48} color={slides[slide].color} />
        </View>

        <Text style={styles.title}>{slides[slide].title}</Text>
        <Text style={styles.subtitle}>{slides[slide].subtitle}</Text>

        {/* Step Indicators */}
        <View style={styles.indicatorContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === slide ? [styles.indicatorActive, { backgroundColor: slides[slide].color }] : null
              ]}
            />
          ))}
        </View>
      </View>

      {/* CTA Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.skipButton} onPress={onComplete}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.nextButton, { backgroundColor: slides[slide].color }]} 
          onPress={handleNext}
        >
          <Text style={styles.nextText}>
            {slide === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <ArrowRight size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.layout.padding.lg,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    justifyContent: 'center',
  },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: theme.layout.borderRadius.sm,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: {
    color: '#000000',
    fontWeight: '900',
    fontSize: 18,
  },
  brandName: {
    color: theme.colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  card: {
    ...theme.glassmorphism,
    borderRadius: theme.layout.borderRadius.lg,
    padding: theme.layout.padding.lg,
    alignItems: 'center',
    marginVertical: 20,
    minHeight: 360,
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 90,
    height: 90,
    borderRadius: theme.layout.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 30,
  },
  title: {
    color: theme.colors.textPrimary,
    ...theme.typography.h2,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    ...theme.typography.body,
    textAlign: 'center',
    paddingHorizontal: 10,
    marginBottom: 40,
  },
  indicatorContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  indicatorActive: {
    width: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  skipText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: theme.layout.borderRadius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
