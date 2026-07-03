// React Native Landing Screen for iOS and Android
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  FlatList,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#2c3e50',
  secondary: '#3498db',
  success: '#27ae60',
  danger: '#e74c3c',
  light: '#f5f5f5',
  border: '#ddd',
  text: '#333',
  white: '#ffffff',
};

const FEATURES = [
  {
    id: '1',
    title: 'Face Recognition Login',
    description: 'Secure, fast, and convenient face-based authentication',
    icon: '👤',
  },
  {
    id: '2',
    title: 'Barter Payments',
    description: 'Exchange goods and services seamlessly',
    icon: '💱',
  },
  {
    id: '3',
    title: 'Credit Line Management',
    description: 'Revolving credit with transparent calculations',
    icon: '💳',
  },
  {
    id: '4',
    title: 'Medical Advice Triage',
    description: 'AI-powered health guidance system',
    icon: '🏥',
  },
  {
    id: '5',
    title: 'Transaction History',
    description: 'Complete audit trail with full transparency',
    icon: '📊',
  },
  {
    id: '6',
    title: 'Mobile Ready',
    description: 'Fully optimized for smartphones and tablets',
    icon: '📱',
  },
];

const STEPS = [
  { id: '1', title: 'Sign Up', description: 'Register your face for authentication' },
  { id: '2', title: 'Connect', description: 'Join your cooperative' },
  { id: '3', title: 'Trade', description: 'Exchange with members' },
  { id: '4', title: 'Grow', description: 'Access credit and grow' },
];

const STATS = [
  { number: '100%', label: 'Transparent', desc: 'Full ledger visibility' },
  { number: '24/7', label: 'Available', desc: 'Always accessible' },
  { number: 'Zero', label: 'Fees', desc: 'Fair pricing' },
  { number: '∞', label: 'Scalable', desc: 'Grows with you' },
];

const LandingScreen = () => {
  const navigation = useNavigation();

  const handleGetStarted = () => {
    navigation.navigate('Login');
  };

  const FeatureCard = ({ item }) => (
    <View style={styles.featureCard}>
      <Text style={styles.featureIcon}>{item.icon}</Text>
      <Text style={styles.featureTitle}>{item.title}</Text>
      <Text style={styles.featureDescription}>{item.description}</Text>
    </View>
  );

  const StepCard = ({ item, index }) => (
    <View style={styles.stepCard}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{index + 1}</Text>
      </View>
      <Text style={styles.stepTitle}>{item.title}</Text>
      <Text style={styles.stepDescription}>{item.description}</Text>
    </View>
  );

  const StatCard = ({ item }) => (
    <View style={styles.statCard}>
      <Text style={styles.statNumber}>{item.number}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
      <Text style={styles.statDesc}>{item.desc}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Nova Barter System</Text>
          <Text style={styles.heroSubtitle}>
            Empowering agricultural cooperatives with modern payment solutions
          </Text>

          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleGetStarted}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => {
              // Scroll to features or navigate
            }}
          >
            <Text style={styles.secondaryButtonText}>Learn More</Text>
          </TouchableOpacity>
        </View>

        {/* Features Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <Text style={styles.sectionSubtitle}>
            Everything your cooperative needs
          </Text>

          <FlatList
            data={FEATURES}
            renderItem={({ item }) => <FeatureCard item={item} />}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.featuresList}
          />
        </View>

        {/* How It Works */}
        <View style={[styles.section, { backgroundColor: COLORS.light }]}>
          <Text style={styles.sectionTitle}>How It Works</Text>

          <FlatList
            data={STEPS}
            renderItem={({ item, index }) => <StepCard item={item} index={index} />}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.stepsList}
          />
        </View>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <FlatList
            data={STATS}
            renderItem={({ item }) => <StatCard item={item} />}
            keyExtractor={(item) => item.label}
            scrollEnabled={false}
            numColumns={2}
            columnWrapperStyle={styles.statsRow}
            contentContainerStyle={styles.statsGrid}
          />
        </View>

        {/* CTA Section */}
        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Ready to Transform?</Text>
          <Text style={styles.ctaSubtitle}>
            Join hundreds of agricultural cooperatives
          </Text>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleGetStarted}
          >
            <Text style={styles.primaryButtonText}>Start Your Journey</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerTitle}>About Nova</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>How It Works</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Contact</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footerColumn}>
            <Text style={styles.footerTitle}>Resources</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Documentation</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>FAQ</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Support</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footerColumn}>
            <Text style={styles.footerTitle}>Legal</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Privacy Policy</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Terms of Service</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Security</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerBottom}>
            © 2026 Nova Barter System. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  // Hero Section
  hero: {
    padding: 24,
    paddingVertical: 60,
    backgroundColor: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.secondary} 100%)`,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: height * 0.6,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  primaryButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '80%',
  },
  primaryButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: COLORS.white,
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '80%',
  },
  secondaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  // Section
  section: {
    padding: 24,
    backgroundColor: COLORS.white,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  // Features
  featuresList: {
    gap: 16,
  },
  featureCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  // Steps
  stepsList: {
    gap: 16,
  },
  stepCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary,
    alignItems: 'center',
  },
  stepNumber: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepNumberText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  // Stats
  statsSection: {
    padding: 24,
    backgroundColor: COLORS.primary,
  },
  statsGrid: {
    gap: 16,
  },
  statsRow: {
    justifyContent: 'space-between',
    gap: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  statDesc: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  // CTA
  ctaSection: {
    padding: 24,
    backgroundColor: COLORS.white,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  ctaSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  // Footer
  footer: {
    backgroundColor: COLORS.primary,
    padding: 24,
  },
  footerColumn: {
    marginBottom: 20,
  },
  footerTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  footerLink: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    marginBottom: 4,
  },
  footerBottom: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    textAlign: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: 16,
  },
});

export default LandingScreen;
