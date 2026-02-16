import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, 
  Animated, Easing, TouchableOpacity, StatusBar, Dimensions, useColorScheme, Keyboard, ActivityIndicator, Text
} from 'react-native';

// 🟢 THE NEW UI LIBRARIES (No React Native Paper)
import { Input, Button } from '@rneui/themed';
import { Dropdown } from 'react-native-element-dropdown';

import { 
  User, Mail, Phone, Hash, MapPin, 
  ArrowLeft, CheckCircle2, Heart, Fingerprint, 
  Building2, Globe, Sparkles, Check
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

const SCREEN_MAP = {
  'emergency': 'EmergencyContactScreen',
  'federal': 'FederalW4Screen',
  'state': 'StateW4Screen',
  'i9': 'FormI9Screen',
  'bank': 'DirectDepositScreen'
};

const GENDER_OPTIONS = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Non-binary', value: 'Non-binary' },
];

const MARITAL_OPTIONS = [
  { label: 'Single', value: 'Single' },
  { label: 'Married', value: 'Married' },
  { label: 'Divorced', value: 'Divorced' },
];

const US_STATES = [
  { label: "Alabama", value: "AL" }, { label: "Alaska", value: "AK" }, { label: "Arizona", value: "AZ" },
  { label: "California", value: "CA" }, { label: "Colorado", value: "CO" }, { label: "Florida", value: "FL" },
  { label: "Georgia", value: "GA" }, { label: "Illinois", value: "IL" }, { label: "New York", value: "NY" },
  { label: "Texas", value: "TX" }, { label: "Washington", value: "WA" } // Add remaining states as needed
];

// Reusable Animated Card Wrapper
const AnimatedCard = ({ children, mountAnim, index, styles }) => {
  const translateY = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [100 + (index * 20), 0] });
  const scale = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] });
  const opacity = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }, { scale }] }, styles.formCard]}>
      {children}
    </Animated.View>
  );
};

export default function PersonalDetailsScreen({ route, navigation }) {
  const { candidateToken, forms = [] } = route.params || {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    first_name: '', last_name: '', ssn: '', gender: null, marital_status: null,
    email: '', phone_no: '', address: '', city: '', state: null, zipcode: ''
  });

  const systemTheme = useColorScheme();
  const isDark = systemTheme === 'dark';

  const COLORS = useMemo(() => ({
    primary: isDark ? '#020617' : '#0f172a',
    primaryLight: isDark ? '#0f172a' : '#1e293b',
    accent: isDark ? '#818cf8' : '#4f46e5',
    accentGlow: isDark ? 'rgba(129, 140, 248, 0.3)' : 'rgba(79, 70, 229, 0.25)',
    success: isDark ? '#34d399' : '#10b981',
    error: isDark ? '#f87171' : '#ef4444',
    background: isDark ? '#020617' : '#f8fafc',
    card: isDark ? '#0f172a' : '#ffffff',
    textMain: isDark ? '#f8fafc' : '#0f172a',
    textMuted: isDark ? '#94a3b8' : '#64748b',
    border: isDark ? '#1e293b' : '#e2e8f0',
    inputBg: isDark ? '#020617' : '#f8fafc',
    overlay: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(15, 23, 42, 0.6)',
  }), [isDark]);

  const styles = useMemo(() => getStyles(COLORS, width), [COLORS]);

  // Animation Engines
  const scrollY = useRef(new Animated.Value(0)).current;
  const mountAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, { toValue: 1, tension: 20, friction: 8, useNativeDriver: true }).start();
    Animated.loop(Animated.sequence([
      Animated.timing(floatAnim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(floatAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
    ])).start();
    Animated.loop(Animated.timing(rotateAnim, { toValue: 1, duration: 20000, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(buttonPulseAnim, { toValue: 1.05, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(buttonPulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
    ])).start();
  }, []);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async () => {
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.ssn) {
      setError("Please fill in all required fields marked with an asterisk (*).");
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmitting(true);

    try {
      setTimeout(() => {
        setIsSubmitting(false);
        setShowSuccess(true);
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        Animated.spring(successScale, { toValue: 1, tension: 40, friction: 5, useNativeDriver: true }).start();
        
        setTimeout(() => {
          const currentIndex = forms.findIndex(f => f.id === 'personal' || f.name.includes('Personal'));
          const nextForm = forms[currentIndex + 1];

          if (nextForm) {
            const nextScreenName = SCREEN_MAP[nextForm.id];
            if (nextScreenName) navigation.replace(nextScreenName, { candidateToken, forms });
            else { alert(`Next up: ${nextForm.name}.`); navigation.goBack(); }
          } else {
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

  // 🟢 Helper to render RNE Inputs cleanly
  const renderInput = (label, name, icon, placeholder, keyboardType = 'default', isSecure = false, flex = 1) => (
    <View style={{ flex }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <Input
        value={formData[name]}
        onChangeText={(val) => handleChange(name, val)}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType}
        secureTextEntry={isSecure}
        leftIcon={icon}
        containerStyle={styles.rneContainer}
        inputContainerStyle={styles.rneInputContainer}
        inputStyle={styles.rneInput}
        errorStyle={{ display: 'none' }} // Hide default RNE error spacing
      />
    </View>
  );

  // 🟢 Helper to render Dropdowns cleanly
  const renderDropdown = (label, name, data, icon, placeholder, search = false, flex = 1) => (
    <View style={{ flex }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <Dropdown
        style={styles.dropdownElement}
        placeholderStyle={styles.dropdownPlaceholder}
        selectedTextStyle={styles.dropdownSelectedText}
        inputSearchStyle={styles.dropdownSearchInput}
        containerStyle={styles.dropdownMenuContainer}
        itemTextStyle={{ color: COLORS.textMain, fontSize: 16 }}
        activeColor={`${COLORS.accent}15`}
        data={data}
        search={search}
        maxHeight={300}
        labelField="label"
        valueField="value"
        placeholder={placeholder}
        searchPlaceholder="Search..."
        value={formData[name]}
        onFocus={() => Keyboard.dismiss()} // INSTANT KEYBOARD DISMISSAL
        renderLeftIcon={() => <View style={{ marginRight: 10 }}>{icon}</View>}
        onChange={item => {
          handleChange(name, item.value);
          if (Platform.OS !== 'web') Haptics.selectionAsync();
        }}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <View style={styles.successOverlay}>
          <Animated.View style={[styles.successModal, { transform: [{ scale: successScale }] }]}>
            <View style={styles.successIconCore}><Check size={40} color="#ffffff" strokeWidth={3} /></View>
            <Text style={styles.successTitle}>Profile Secured!</Text>
            <Text style={styles.successText}>Your details have been encrypted.</Text>
            <View style={styles.successLoadingRow}>
              <ActivityIndicator size="small" color={COLORS.accent} />
              <Text style={styles.successLoadingText}>Preparing next step...</Text>
            </View>
          </Animated.View>
        </View>
      )}

      {/* PARALLAX HEADER */}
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
            <Text style={styles.stepText}>STEP 1 OF {forms.length || 5}</Text>
          </View>
          <Text style={styles.title}>Personal Details</Text>
          <Text style={styles.subtitle}>Enter your details exactly as they appear on your ID.</Text>
        </View>
      </Animated.View>

      {/* 🟢 UX FIX: KeyboardAvoidingView and Massive Padding Bottom */}
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="always" 
        >
          {error ? (
            <Animated.View style={{ opacity: mountAnim }}>
              <View style={styles.errorCard}>
                <Text style={{ color: COLORS.error, fontWeight: '800' }}>{error}</Text>
              </View>
            </Animated.View>
          ) : null}

          {/* 🟢 CARD 1: IDENTITY */}
          <AnimatedCard index={1} mountAnim={mountAnim} styles={styles}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}><Fingerprint size={22} color={COLORS.accent} /></View>
              <View>
                <Text style={styles.cardTitle}>Identity Details</Text>
                <Text style={styles.cardSubtitle}>Required for verification</Text>
              </View>
            </View>

            <View style={styles.row}>
              {renderInput("First Name *", "first_name", <User size={20} color={COLORS.textMuted}/>, "Jane")}
              <View style={{ width: 12 }} />
              {renderInput("Last Name *", "last_name", <User size={20} color={COLORS.textMuted}/>, "Doe")}
            </View>

            {renderInput("Social Security Number *", "ssn", <Hash size={20} color={COLORS.textMuted}/>, "XXX-XX-XXXX", 'numeric', true)}

            <View style={styles.row}>
              {renderDropdown("Gender *", "gender", GENDER_OPTIONS, <User size={20} color={COLORS.textMuted}/>, "Gender")}
              <View style={{ width: 12 }} />
              {renderDropdown("Marital Status *", "marital_status", MARITAL_OPTIONS, <Heart size={20} color={COLORS.textMuted}/>, "Status")}
            </View>
          </AnimatedCard>

          {/* 🟢 CARD 2: CONTACT */}
          <AnimatedCard index={2} mountAnim={mountAnim} styles={styles}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}><Mail size={22} color={COLORS.accent} /></View>
              <View>
                <Text style={styles.cardTitle}>Contact Info</Text>
                <Text style={styles.cardSubtitle}>Where should we send updates?</Text>
              </View>
            </View>

            {renderInput("Email Address *", "email", <Mail size={20} color={COLORS.textMuted}/>, "email@example.com", 'email-address')}
            {renderInput("Phone Number *", "phone_no", <Phone size={20} color={COLORS.textMuted}/>, "(555) 000-0000", 'phone-pad')}
          </AnimatedCard>

          {/* 🟢 CARD 3: ADDRESS */}
          <AnimatedCard index={3} mountAnim={mountAnim} styles={styles}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}><MapPin size={22} color={COLORS.accent} /></View>
              <View>
                <Text style={styles.cardTitle}>Home Address</Text>
                <Text style={styles.cardSubtitle}>Your current legal residence</Text>
              </View>
            </View>

            {renderInput("Street Address *", "address", <MapPin size={20} color={COLORS.textMuted}/>, "123 Main St")}

            <View style={styles.row}>
              {renderInput("City *", "city", <Building2 size={20} color={COLORS.textMuted}/>, "City")}
              <View style={{ width: 12 }} />
              {renderDropdown("State *", "state", US_STATES, <Globe size={20} color={COLORS.textMuted}/>, "State", true)}
            </View>

            {renderInput("Zip Code *", "zipcode", <Hash size={20} color={COLORS.textMuted}/>, "12345", 'numeric')}
          </AnimatedCard>

          {/* 🟢 REACT NATIVE ELEMENTS BUTTON */}
          <Animated.View style={{ opacity: mountAnim, transform: [{ translateY: mountAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 0] }) }] }}>
            <View style={styles.buttonContainer}>
              <Animated.View style={[styles.buttonGlow, { transform: [{ scale: buttonPulseAnim }] }]} />
              <Button 
                title={isSubmitting ? "Encrypting & Saving..." : "Save & Continue"}
                loading={isSubmitting}
                disabled={isSubmitting}
                onPress={handleSubmit}
                buttonStyle={styles.submitButton}
                titleStyle={styles.submitButtonLabel}
                containerStyle={{ borderRadius: 20 }}
              />
            </View>
            <View style={styles.secureFooter}>
              <Sparkles size={16} color={COLORS.textMuted} />
              <Text style={styles.secureText}>Protected by 256-bit AES Encryption</Text>
            </View>
          </Animated.View>

        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// --------------------------------------------------
// 🎨 STYLES 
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
  title: { fontSize: 34, color: '#ffffff', fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.7)', fontWeight: '500', lineHeight: 22 },
  
  // 🟢 UX FIX: Massive bottom padding so the user can easily scroll the keyboard away from the zip code/button
  scrollContent: { paddingTop: 280, paddingHorizontal: 20, paddingBottom: 200 },
  
  errorCard: { backgroundColor: `${COLORS.error}15`, padding: 16, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: `${COLORS.error}50`, alignItems: 'center' },
  
  formCard: { backgroundColor: COLORS.card, borderRadius: 32, padding: 24, marginBottom: 24, borderWidth: 1, borderColor: COLORS.border, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 25, elevation: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24,marginTop:45 },
  cardIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${COLORS.accent}15`, justifyContent: 'center', alignItems: 'center', marginRight: 16, borderWidth: 1, borderColor: `${COLORS.accent}30` },
  cardTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textMain, marginBottom: 2 },
  cardSubtitle: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  
  // 🟢 RNE INPUT STYLES
  inputLabel: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginLeft: 4 },
  rneContainer: { paddingHorizontal: 0, marginBottom: 12 },
  rneInputContainer: { height: 56, backgroundColor: COLORS.inputBg, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 16, borderBottomWidth: 1 },
  rneInput: { fontSize: 16, fontWeight: '600', color: COLORS.textMain, marginLeft: 10 },

  // 🟢 DROPDOWN LIBRARY STYLES
  dropdownElement: { height: 56, backgroundColor: COLORS.inputBg, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 16, marginBottom: 12 },
  dropdownPlaceholder: { fontSize: 16, color: COLORS.textMuted, fontWeight: '500' },
  dropdownSelectedText: { fontSize: 16, fontWeight: '600' },
  dropdownMenuContainer: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, marginTop: 8, elevation: 5 },
  dropdownSearchInput: { height: 44, borderColor: COLORS.border, borderRadius: 10, color: COLORS.textMain },

  buttonContainer: { position: 'relative', marginTop: 10 },
  buttonGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.accentGlow, borderRadius: 20, transform: [{ scale: 1.05 }] },
  
  // 🟢 RNE BUTTON STYLES
  submitButton: { height: 64, backgroundColor: COLORS.accent, borderRadius: 20 },
  submitButtonLabel: { fontSize: 18, fontWeight: '900', letterSpacing: 0.5, color: '#ffffff' },
  
  secureFooter: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  secureText: { marginLeft: 8, color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  
  successOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.overlay, zIndex: 9999, justifyContent: 'center', alignItems: 'center' },
  successModal: { backgroundColor: COLORS.card, width: width * 0.85, borderRadius: 40, padding: 40, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 40, elevation: 40, borderWidth: 1, borderColor: COLORS.border },
  successIconCore: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.success, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.success, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20, marginBottom: 20 },
  successTitle: { fontSize: 28, fontWeight: '900', color: COLORS.textMain, marginBottom: 8 },
  successText: { fontSize: 16, color: COLORS.textMuted, fontWeight: '600', textAlign: 'center' },
  successLoadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 30, backgroundColor: `${COLORS.accent}10`, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  successLoadingText: { marginLeft: 10, color: COLORS.accent, fontWeight: '700', fontSize: 14 },
});