import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, 
  Animated, Easing, TouchableOpacity, StatusBar, Dimensions, useColorScheme 
} from 'react-native';
import { Text, TextInput, Button, Surface, ActivityIndicator } from 'react-native-paper';
import { 
  UserPlus, Mail, Phone, MapPin, ArrowLeft, CheckCircle2, 
  Heart, ShieldCheck, Zap, Sparkles, Check, Users
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

// 🟢 THE WORKFLOW ROUTING MAP
const SCREEN_MAP = {
  'emergency': 'EmergencyContactScreen',
  'federal': 'FederalW4Screen',
  'state': 'StateW4Screen',
  'i9': 'FormI9Screen',
  'bank': 'DirectDepositScreen'
};

export default function EmergencyContactScreen({ route, navigation }) {
  // 🟢 Extract the candidate token and the dynamic workflow list
  const { candidateToken, forms = [] } = route.params || {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    ec1_name: '', ec1_relationship: '', ec1_phone: '', ec1_email: '', ec1_address: '',
    ec2_name: '', ec2_relationship: '', ec2_phone: '', ec2_email: '', ec2_address: ''
  });

  // 🌓 DYNAMIC THEME ENGINE
  const systemTheme = useColorScheme();
  const isDark = systemTheme === 'dark';

  const COLORS = useMemo(() => ({
    primary: isDark ? '#020617' : '#0f172a',
    primaryLight: isDark ? '#0f172a' : '#1e293b',
    accent: isDark ? '#818cf8' : '#6366f1',
    accentGlow: isDark ? 'rgba(129, 140, 248, 0.4)' : 'rgba(99, 102, 241, 0.3)',
    success: isDark ? '#34d399' : '#10b981',
    error: isDark ? '#f87171' : '#ef4444',
    background: isDark ? '#020617' : '#f8fafc',
    card: isDark ? '#0f172a' : '#ffffff',
    textMain: isDark ? '#f8fafc' : '#0f172a',
    textMuted: isDark ? '#94a3b8' : '#64748b',
    border: isDark ? '#1e293b' : '#f1f5f9',
    inputBg: isDark ? '#0f172a' : '#f8fafc',
    overlay: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(15, 23, 42, 0.6)',
  }), [isDark]);

  const styles = useMemo(() => getStyles(COLORS, width), [COLORS]);

  // 🎯 ULTRA-ANIMATION ENGINES
  const scrollY = useRef(new Animated.Value(0)).current;
  const mountAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0.2)).current; // Starts at 20%
  const floatAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;
  
  // Success Modal Animations
  const successScale = useRef(new Animated.Value(0)).current;
  const rippleAnim1 = useRef(new Animated.Value(0)).current;
  const rippleAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, { toValue: 1, tension: 15, friction: 8, useNativeDriver: true }).start();
    
    // Animate progress bar from 20% to 40%
    Animated.timing(progressAnim, { toValue: 0.4, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    
    Animated.loop(Animated.sequence([
      Animated.timing(floatAnim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(floatAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
    ])).start();
    Animated.loop(Animated.timing(rotateAnim, { toValue: 1, duration: 20000, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(buttonPulseAnim, { toValue: 1.1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(buttonPulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
    ])).start();
  }, []);

  const triggerSuccessRipples = () => {
    Animated.loop(
      Animated.stagger(400, [
        Animated.parallel([
          Animated.timing(rippleAnim1, { toValue: 1, duration: 2000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(rippleAnim1, { toValue: 0, duration: 2000, delay: 1000, useNativeDriver: true })
        ]),
        Animated.parallel([
          Animated.timing(rippleAnim2, { toValue: 1, duration: 2000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(rippleAnim2, { toValue: 0, duration: 2000, delay: 1000, useNativeDriver: true })
        ])
      ])
    ).start();
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async () => {
    if (!formData.ec1_name || !formData.ec1_relationship || !formData.ec1_phone) {
      setError("Please complete all required fields in the Primary Contact section.");
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmitting(true);

    try {
      // 1. Send data to your Django backend
      // await api.post('/emergency-contact/', { token: candidateToken, ...formData });

      // Simulating API Call
      setTimeout(() => {
        setIsSubmitting(false);
        setShowSuccess(true);
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        Animated.spring(successScale, { toValue: 1, tension: 40, friction: 5, useNativeDriver: true }).start();
        triggerSuccessRipples();

        // 🟢 DYNAMIC ROUTING ENGINE
        setTimeout(() => {
          // 1. Find the current form's index (Emergency Contact)
          const currentIndex = forms.findIndex(f => f.id === 'emergency' || f.name.includes('Emergency'));
          
          // 2. Identify the next form in the workflow array
          const nextForm = forms[currentIndex + 1];

          if (nextForm) {
            // 3. Map the backend ID to a React Native screen
            const nextScreenName = SCREEN_MAP[nextForm.id];
            
            if (nextScreenName) {
              navigation.replace(nextScreenName, { candidateToken, forms });
            } else {
              alert(`Next up is: ${nextForm.name}. Screen not built yet.`);
              navigation.goBack();
            }
          } else {
            // Workflow complete! Head back to dashboard
            navigation.goBack();
          }
        }, 2500);

      }, 2000); 
    } catch (err) {
      setError(err.message || "Connection failed.");
      setIsSubmitting(false);
    }
  };

  const headerTranslateY = scrollY.interpolate({ inputRange: [0, 200], outputRange: [0, -90], extrapolate: 'clamp' });
  const floatUp = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const floatDown = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 20] });
  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const reverseSpin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] });
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const AnimatedCard = ({ children, index }) => {
    const translateY = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [100 + (index * 20), 0] });
    const scale = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
    const opacity = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

    return (
      <Animated.View style={{ opacity, transform: [{ translateY }, { scale }] }}>
        <Surface style={styles.formCard} elevation={isDark ? 0 : 3}>
          {children}
        </Surface>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* 🟢 ULTRA-PREMIUM SUCCESS MODAL */}
      {showSuccess && (
        <View style={styles.successOverlay}>
          <Animated.View style={[styles.successModal, { transform: [{ scale: successScale }] }]}>
            <View style={styles.rippleContainer}>
              <Animated.View style={[styles.ripple, { transform: [{ scale: rippleAnim1.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) }], opacity: rippleAnim1.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }) }]} />
              <Animated.View style={[styles.ripple, { transform: [{ scale: rippleAnim2.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) }], opacity: rippleAnim2.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }) }]} />
              <View style={styles.successIconCore}>
                <Check size={40} color="#ffffff" strokeWidth={3} />
              </View>
            </View>

            <Text style={styles.successTitle}>Contacts Secured!</Text>
            <Text style={styles.successText}>Your emergency info has been saved.</Text>
            
            <View style={styles.successLoadingRow}>
              <ActivityIndicator size="small" color={COLORS.accent} />
              <Text style={styles.successLoadingText}>Preparing next step...</Text>
            </View>
          </Animated.View>
        </View>
      )}

      {/* 🟦 DEEP SPACE PARALLAX HEADER */}
      <Animated.View style={[styles.headerBackground, { transform: [{ translateY: headerTranslateY }] }]}>
        <Animated.View style={[styles.headerDecorativeCircle, { transform: [{ translateY: floatUp }, { rotate: spin }] }]} />
        <Animated.View style={[styles.headerDecorativeCircle2, { transform: [{ translateY: floatDown }, { rotate: reverseSpin }] }]} />
        
        <View style={styles.topNavRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonWrapper} activeOpacity={0.7}>
            <ArrowLeft color="#ffffff" size={20} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerTextContainer}>
          <View style={styles.stepBadge}>
            <Sparkles size={14} color={COLORS.accent} />
            <Text style={styles.stepText}>STEP 2 OF {forms.length || 5}</Text>
          </View>
          
          <View style={styles.customProgressTrack}>
            <Animated.View style={[styles.customProgressFill, { width: progressWidth }]} />
          </View>

          <Text style={styles.title}>Emergency Contacts</Text>
          <Text style={styles.subtitle}>Who should we reach out to in case of an emergency? Information is kept strictly confidential.</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : null}>
        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <Animated.View style={{ opacity: mountAnim }}>
              <Surface style={styles.errorCard} elevation={0}>
                <Text style={{ color: COLORS.error, fontWeight: '800' }}>{error}</Text>
              </Surface>
            </Animated.View>
          ) : null}

          {/* 🟢 CARD 1: PRIMARY CONTACT */}
          <AnimatedCard index={1}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}><ShieldCheck size={22} color={COLORS.accent} /></View>
              <View>
                <Text style={styles.cardTitle}>Primary Contact</Text>
                <Text style={styles.cardSubtitle}>Required</Text>
              </View>
            </View>

            <TextInput
              mode="outlined" label="Full Name *" value={formData.ec1_name} onChangeText={(t) => handleChange('ec1_name', t)}
              left={<TextInput.Icon icon={() => <UserPlus size={20} color={COLORS.textMuted} />} />}
              style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
              textColor={COLORS.textMain}
            />

            <View style={styles.inputRow}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <TextInput
                  mode="outlined" label="Relationship *" value={formData.ec1_relationship} onChangeText={(t) => handleChange('ec1_relationship', t)}
                  left={<TextInput.Icon icon={() => <Heart size={20} color={COLORS.textMuted} />} />}
                  style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
                  textColor={COLORS.textMain}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput
                  mode="outlined" label="Phone *" keyboardType="phone-pad" value={formData.ec1_phone} onChangeText={(t) => handleChange('ec1_phone', t)}
                  left={<TextInput.Icon icon={() => <Phone size={20} color={COLORS.textMuted} />} />}
                  style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
                  textColor={COLORS.textMain}
                />
              </View>
            </View>

            <TextInput
              mode="outlined" label="Email Address" keyboardType="email-address" autoCapitalize="none" value={formData.ec1_email} onChangeText={(t) => handleChange('ec1_email', t)}
              left={<TextInput.Icon icon={() => <Mail size={20} color={COLORS.textMuted} />} />}
              style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
              textColor={COLORS.textMain} placeholder="Optional"
            />

            <TextInput
              mode="outlined" label="Address" value={formData.ec1_address} onChangeText={(t) => handleChange('ec1_address', t)}
              left={<TextInput.Icon icon={() => <MapPin size={20} color={COLORS.textMuted} />} />}
              style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
              textColor={COLORS.textMain} placeholder="Optional"
            />
          </AnimatedCard>

          {/* 🟢 CARD 2: SECONDARY CONTACT */}
          <AnimatedCard index={2}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: `${COLORS.textMuted}15`, borderColor: `${COLORS.textMuted}30` }]}>
                <Users size={22} color={COLORS.textMuted} />
              </View>
              <View>
                <Text style={styles.cardTitle}>Secondary Contact</Text>
                <Text style={styles.cardSubtitle}>Optional backup</Text>
              </View>
            </View>

            <TextInput
              mode="outlined" label="Full Name" value={formData.ec2_name} onChangeText={(t) => handleChange('ec2_name', t)}
              left={<TextInput.Icon icon={() => <UserPlus size={20} color={COLORS.textMuted} />} />}
              style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
              textColor={COLORS.textMain}
            />

            <View style={styles.inputRow}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <TextInput
                  mode="outlined" label="Relationship" value={formData.ec2_relationship} onChangeText={(t) => handleChange('ec2_relationship', t)}
                  left={<TextInput.Icon icon={() => <Heart size={20} color={COLORS.textMuted} />} />}
                  style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
                  textColor={COLORS.textMain}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput
                  mode="outlined" label="Phone" keyboardType="phone-pad" value={formData.ec2_phone} onChangeText={(t) => handleChange('ec2_phone', t)}
                  left={<TextInput.Icon icon={() => <Phone size={20} color={COLORS.textMuted} />} />}
                  style={styles.input} theme={{ roundness: 16, colors: { background: COLORS.inputBg, primary: COLORS.accent, outline: 'transparent' } }}
                  textColor={COLORS.textMain}
                />
              </View>
            </View>
          </AnimatedCard>

          {/* 🟢 ULTRA-PREMIUM SUBMIT BUTTON */}
          <Animated.View style={{ opacity: mountAnim, transform: [{ translateY: mountAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] }) }] }}>
            <View style={styles.buttonContainer}>
              <Animated.View style={[styles.buttonGlow, { transform: [{ scale: buttonPulseAnim }] }]} />
              
              <Button 
                mode="contained" 
                onPress={handleSubmit} 
                loading={isSubmitting}
                disabled={isSubmitting}
                buttonColor={COLORS.accent}
                style={styles.submitButton}
                contentStyle={styles.submitButtonContent}
                labelStyle={styles.submitButtonLabel}
              >
                {isSubmitting ? 'Encrypting & Saving...' : 'Save & Continue'}
              </Button>
            </View>
            <View style={styles.secureFooter}>
              <Zap size={16} color={COLORS.textMuted} />
              <Text style={styles.secureText}>Available to HR instantly</Text>
            </View>
          </Animated.View>

        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// --------------------------------------------------
// 🎨 DYNAMIC STYLES 
// --------------------------------------------------
const getStyles = (COLORS, width) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: 320, backgroundColor: COLORS.primaryLight, borderBottomLeftRadius: 50, borderBottomRightRadius: 50, overflow: 'hidden', zIndex: 10 },
  headerDecorativeCircle: { position: 'absolute', top: -80, right: -50, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  headerDecorativeCircle2: { position: 'absolute', bottom: 10, left: -80, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  topNavRow: { flexDirection: 'row', alignItems: 'center', marginTop: StatusBar.currentHeight || 50, paddingHorizontal: 20 },
  backButtonWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  backButtonText: { color: '#ffffff', fontWeight: '900', marginLeft: 6, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 },
  headerTextContainer: { paddingHorizontal: 24, marginTop: 25 },
  stepBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  stepText: { color: '#ffffff', fontSize: 12, fontWeight: '900', letterSpacing: 1, marginLeft: 6 },
  customProgressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 3, marginBottom: 24, width: '60%', overflow: 'hidden' },
  customProgressFill: { height: '100%', backgroundColor: COLORS.accent, borderRadius: 3 },
  title: { fontSize: 34, color: '#ffffff', fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.7)', fontWeight: '500', lineHeight: 22 },
  scrollContent: { paddingTop: 330, paddingHorizontal: 20, paddingBottom: 60 },
  errorCard: { backgroundColor: `${COLORS.error}15`, padding: 16, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: `${COLORS.error}50`, alignItems: 'center' },
  formCard: { backgroundColor: COLORS.card, borderRadius: 32, padding: 24, marginBottom: 20, borderWidth: 1, borderColor: COLORS.border, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 25 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  cardIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${COLORS.accent}15`, justifyContent: 'center', alignItems: 'center', marginRight: 16, borderWidth: 1, borderColor: `${COLORS.accent}30` },
  cardTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textMain, marginBottom: 2 },
  cardSubtitle: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between' },
  input: { backgroundColor: COLORS.inputBg, marginBottom: 16, fontSize: 16 },
  buttonContainer: { position: 'relative', marginTop: 10 },
  buttonGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.accentGlow, borderRadius: 20, transform: [{ scale: 1.05 }] },
  submitButton: { borderRadius: 20, elevation: 10, shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 15 },
  submitButtonContent: { height: 64 },
  submitButtonLabel: { fontSize: 18, fontWeight: '900', letterSpacing: 0.5 },
  secureFooter: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  secureText: { marginLeft: 8, color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  successOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.overlay, zIndex: 9999, justifyContent: 'center', alignItems: 'center' },
  successModal: { backgroundColor: COLORS.card, width: width * 0.85, borderRadius: 40, padding: 40, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 40, elevation: 40, borderWidth: 1, borderColor: COLORS.border },
  rippleContainer: { width: 100, height: 100, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  ripple: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.success },
  successIconCore: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.success, justifyContent: 'center', alignItems: 'center', zIndex: 2, shadowColor: COLORS.success, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20 },
  successTitle: { fontSize: 28, fontWeight: '900', color: COLORS.textMain, marginBottom: 8 },
  successText: { fontSize: 16, color: COLORS.textMuted, fontWeight: '600', textAlign: 'center' },
  successLoadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 30, backgroundColor: `${COLORS.accent}10`, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  successLoadingText: { marginLeft: 10, color: COLORS.accent, fontWeight: '700', fontSize: 14 }
});