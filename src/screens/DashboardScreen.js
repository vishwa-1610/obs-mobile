import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { 
  View, StyleSheet, Animated, ActivityIndicator, 
  TouchableOpacity, StatusBar, Dimensions, ScrollView,
  Platform, useColorScheme, Text,Easing
} from 'react-native';

// 🟢 USING RNEUI (Zero React Native Paper)
import { Button } from '@rneui/themed';

import { 
  Mail, FileText, ChevronRight, LogOut, 
  CircleUserRound, LifeBuoy, PhoneCall, ShieldCheck, 
  ArrowLeft, Sparkles, CheckCircle2, 
  TrendingUp, Bell, HelpCircle,
  BookOpen, Zap, Shield, Lock,
  Building2, Home, Menu, X,AlertCircle
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

import { getPendingForms } from '../api/onboarding'; 

const { width, height } = Dimensions.get('window');

export default function DashboardScreen({ route, navigation }) {
  const { candidateToken = '', candidateData = {}, companyCode = '' } = route.params || {};

  const [forms, setForms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [showSideMenu, setShowSideMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // 🌓 DYNAMIC THEME ENGINE
  const systemTheme = useColorScheme();
  const isDark = systemTheme === 'dark';

  const COLORS = useMemo(() => ({
    primary: isDark ? '#020617' : '#0f172a',
    primaryLight: isDark ? '#0f172a' : '#334155',  
    accent: isDark ? '#818cf8' : '#4f46e5',
    success: isDark ? '#34d399' : '#10b981',       
    warning: isDark ? '#fbbf24' : '#f59e0b',       
    error: isDark ? '#f87171' : '#ef4444',         
    background: isDark ? '#020617' : '#f8fafc',
    card: isDark ? '#0f172a' : '#ffffff',
    textMain: isDark ? '#f8fafc' : '#0f172a',
    textSecondary: isDark ? '#cbd5e1' : '#334155', 
    textMuted: isDark ? '#94a3b8' : '#64748b',
    border: isDark ? '#1e293b' : '#e2e8f0',
    overlay: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)',
  }), [isDark]);

  const styles = useMemo(() => getStyles(COLORS, width), [COLORS]);

  // 🎯 ANIMATION ENGINES
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const menuAnim = useRef(new Animated.Value(-width)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const floatingAnims = useRef([...Array(5)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true, easing: Easing.out(Easing.exp) }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 20, friction: 7, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true, easing: Easing.inOut(Easing.ease) })
        ])
      ),
      Animated.loop(Animated.timing(shimmerAnim, { toValue: 1, duration: 2000, useNativeDriver: true, easing: Easing.linear }))
    ]).start();

    floatingAnims.forEach((anim, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: -6, duration: 2000 + index * 400, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
          Animated.timing(anim, { toValue: 6, duration: 2000 + index * 400, useNativeDriver: true, easing: Easing.inOut(Easing.sin) })
        ])
      ).start();
    });

    if (candidateToken) loadForms();
    else { setError("Session lost. Please log in again."); setIsLoading(false); }
  }, [candidateToken]);

  const loadForms = async () => {
    try {
      setIsLoading(true);
      const data = await getPendingForms(candidateToken);
      setForms(data);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsLoading(false);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadForms();
    setRefreshing(false);
  }, []);

  const handleLogout = async () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start(async () => {
      await AsyncStorage.multiRemove(['candidateToken', 'companyCode', 'candidateData']);
      navigation.replace('Welcome');
    });
  };

  const toggleSideMenu = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const toValue = showSideMenu ? -width : 0;
    setShowSideMenu(!showSideMenu);
    Animated.spring(menuAnim, { toValue, useNativeDriver: true, damping: 20, mass: 1, stiffness: 100 }).start();
  };

  const navigateToTab = (tab) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    
    if (showSideMenu) {
      setShowSideMenu(false);
      Animated.spring(menuAnim, { toValue: -width, useNativeDriver: true, damping: 20, mass: 1, stiffness: 100 }).start();
    }
    
    setActiveTab(tab);
  };

  const renderShimmerEffect = () => {
    const translateX = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [-width, width] });
    return (
      <View style={styles.shimmerContainer}>
        {[1, 2, 3].map((_, index) => (
          <View key={index} style={[styles.shimmerCard, !isDark && styles.shadowLight]}>
            <View style={styles.shimmerContent}>
              <Animated.View style={[styles.shimmerOverlay, { transform: [{ translateX }] }]} />
              <View style={styles.shimmerIcon} />
              <View style={styles.shimmerText}>
                <View style={styles.shimmerLine} />
                <View style={[styles.shimmerLine, { width: '60%' }]} />
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderWaveAnimation = () => {
    const waveTranslate = waveAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
    return (
      <Animated.View style={[styles.waveContainer, { transform: [{ translateY: waveTranslate }] }]}>
        <View style={styles.wave} />
        <View style={[styles.wave, styles.wave2]} />
      </Animated.View>
    );
  };

  // --------------------------------------------------
  // 🟢 FIXED: SIDE MENU (PURE VIEW + DELAYPRESSIN={0})
  // --------------------------------------------------
  const renderSideMenu = () => (
    <Animated.View style={[styles.sideMenu, { transform: [{ translateX: menuAnim }] }]}>
      <View style={styles.menuHeader}>
        <TouchableOpacity style={styles.closeMenuBtn} onPress={toggleSideMenu} activeOpacity={0.7} delayPressIn={0}>
          <X color="#ffffff" size={24} />
        </TouchableOpacity>
        <View style={styles.menuAvatar}>
          <Text style={styles.menuAvatarText}>{candidateData?.first_name?.[0] || 'U'}</Text>
        </View>
        <Text style={styles.menuName}>{candidateData?.first_name} {candidateData?.last_name}</Text>
        <Text style={styles.menuEmail}>{candidateData?.email || 'No email provided'}</Text>
      </View>

      {/* 🔥 THE FIX: THIS IS NOW A <View>. NO SCROLLVIEW TO STEAL YOUR TAPS! */}
      <View style={{ flex: 1, paddingTop: 10 }}>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigateToTab('home')} activeOpacity={0.7} delayPressIn={0}>
          <Home size={20} color={COLORS.accent} />
          <Text style={styles.menuItemText}>Dashboard Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigateToTab('tasks')} activeOpacity={0.7} delayPressIn={0}>
          <FileText size={20} color={COLORS.accent} />
          <Text style={styles.menuItemText}>Pending Tasks</Text>
          {forms.length > 0 && (
            <View style={styles.menuBadge}>
              <Text style={styles.menuBadgeText}>{forms.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigateToTab('profile')} activeOpacity={0.7} delayPressIn={0}>
          <CircleUserRound size={20} color={COLORS.accent} />
          <Text style={styles.menuItemText}>My Profile</Text>
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        <TouchableOpacity style={styles.menuItem} onPress={() => navigateToTab('documents')} activeOpacity={0.7} delayPressIn={0}>
          <BookOpen size={20} color={COLORS.accent} />
          <Text style={styles.menuItemText}>Document Center</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => navigateToTab('support')} activeOpacity={0.7} delayPressIn={0}>
          <HelpCircle size={20} color={COLORS.accent} />
          <Text style={styles.menuItemText}>Help & Support</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { marginTop: 20 }]} onPress={handleLogout} activeOpacity={0.7} delayPressIn={0}>
          <LogOut size={20} color={COLORS.error} />
          <Text style={[styles.menuItemText, { color: COLORS.error }]}>Secure Sign Out</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  // --------------------------------------------------
  // 🟢 HOME TAB 
  // --------------------------------------------------
  const renderHomeTab = () => {
    const headerScale = scrollY.interpolate({ inputRange: [-100, 0, 100], outputRange: [1.2, 1, 0.9], extrapolate: 'clamp' });
    const headerOpacity = scrollY.interpolate({ inputRange: [0, 100, 200], outputRange: [1, 0.5, 0], extrapolate: 'clamp' });

    const totalExpectedTasks = 5; 
    const completedTasks = Math.max(0, totalExpectedTasks - forms.length);
    const progressPercent = forms.length === 0 ? 1 : (completedTasks / totalExpectedTasks);

    const stats = [
      { label: 'Pending Forms', value: forms.length, icon: FileText, color: COLORS.accent },
      { label: 'Status', value: candidateData?.status === 'PENDING' ? 'Action Req' : 'Active', icon: Zap, color: COLORS.warning },
    ];

    return (
      <View style={styles.tabContainer}>
        {renderWaveAnimation()}
        <Animated.ScrollView
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.scrollPaddingFix} 
          keyboardShouldPersistTaps="always"
        >
          <Animated.View style={[styles.homeHeader, { transform: [{ scale: headerScale }], opacity: headerOpacity }]}>
            <View style={styles.homeHeaderContent}>
              <View>
                <Text style={styles.homeGreeting}>Welcome aboard,</Text>
                <Text style={styles.homeName}>{candidateData?.first_name}</Text>
              </View>
              <TouchableOpacity onPress={toggleSideMenu} style={styles.menuButton} activeOpacity={0.7} delayPressIn={0}>
                <Menu color="#ffffff" size={24} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          <View style={styles.homeContent}>
            
            <View style={[styles.progressSection, !isDark && styles.shadowLight]}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Your Onboarding</Text>
                <View style={[styles.progressBadge, { backgroundColor: forms.length === 0 ? `${COLORS.success}20` : `${COLORS.accent}20` }]}>
                  <Zap size={16} color={forms.length === 0 ? COLORS.success : COLORS.accent} />
                  <Text style={[styles.progressBadgeText, { color: forms.length === 0 ? COLORS.success : COLORS.accent }]}>
                    {forms.length === 0 ? '100%' : `${Math.round(progressPercent * 100)}%`}
                  </Text>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <Animated.View style={[styles.progressFill, { width: `${forms.length === 0 ? 100 : progressPercent * 100}%`, backgroundColor: forms.length === 0 ? COLORS.success : COLORS.accent }]} />
              </View>
              <Text style={{color: COLORS.textMuted, fontSize: 13, marginTop: 8, fontWeight: '500'}}>
                {forms.length === 0 
                  ? "Congratulations! You have completed all required paperwork." 
                  : `You have ${forms.length} forms left to submit to ${candidateData?.client_name || companyCode}.`}
              </Text>
            </View>

            <View style={styles.statsGrid}>
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Animated.View key={index} style={[styles.statCard, { transform: [{ translateY: floatingAnims[index] }] }, !isDark && styles.shadowLight]}>
                    <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                      <Icon size={26} color={stat.color} />
                    </View>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </Animated.View>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>Recent Activity</Text>
            
            <View style={[styles.activityCard, !isDark && styles.shadowLight]}>
              <View style={[styles.activityIcon, { backgroundColor: `${COLORS.success}15` }]}>
                <CheckCircle2 size={20} color={COLORS.success} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Profile Created</Text>
                <Text style={styles.activityTime}>System • {candidateData?.client_name || companyCode}</Text>
              </View>
            </View>

            {forms.length > 0 && (
              <View style={[styles.activityCard, !isDark && styles.shadowLight]}>
                <View style={[styles.activityIcon, { backgroundColor: `${COLORS.warning}15` }]}>
                  <AlertCircle size={20} color={COLORS.warning} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{forms.length} New Tasks Assigned</Text>
                  <Text style={styles.activityTime}>Action Required</Text>
                </View>
                <Button 
                  title="View" 
                  type="clear" 
                  titleStyle={{ color: COLORS.accent, fontWeight: '800' }} 
                  onPress={() => navigateToTab('tasks')} 
                />
              </View>
            )}
            
            {forms.length > 0 && (
              <Button 
                title="Continue Onboarding"
                buttonStyle={{ backgroundColor: COLORS.accent, height: 56, borderRadius: 16 }}
                containerStyle={{ marginTop: 20, borderRadius: 16 }}
                titleStyle={{ fontSize: 16, fontWeight: '800' }}
                onPress={() => navigateToTab('tasks')}
              />
            )}

          </View>
        </Animated.ScrollView>
      </View>
    );
  };

  // --------------------------------------------------
  // 🟢 TASKS TAB 
  // --------------------------------------------------
  const renderTasksTab = () => {
    const headerTranslateY = scrollY.interpolate({ inputRange: [0, 200], outputRange: [0, -100], extrapolate: 'clamp' });
    const headerOpacity = scrollY.interpolate({ inputRange: [0, 100, 150], outputRange: [1, 0.5, 0], extrapolate: 'clamp' });
    const taskCardScale = scrollY.interpolate({ inputRange: [-100, 0, 100], outputRange: [1, 1, 0.98], extrapolate: 'clamp' });

    if (isLoading) return renderShimmerEffect();

    return (
      <View style={styles.tabContainer}>
        <Animated.View style={[styles.tasksHeader, { transform: [{ translateY: headerTranslateY }], opacity: headerOpacity }]}>
          <View style={styles.tasksHeaderContent}>
            <TouchableOpacity onPress={toggleSideMenu} style={styles.headerMenuButton} activeOpacity={0.7} delayPressIn={0}>
              <Menu color="#ffffff" size={24} />
            </TouchableOpacity>
            <View>
              <Text style={styles.tasksHeaderTitle}>Your Tasks</Text>
              <Text style={styles.tasksHeaderSubtitle}>{forms.length} items require attention</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </Animated.View>

        <Animated.FlatList
          data={forms}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="always" 
          contentContainerStyle={[styles.tasksList, styles.scrollPaddingFix]} 
          ListHeaderComponent={<View style={{ height: 20 }} />}
          renderItem={({ item, index }) => (
            <Animated.View
              style={[
                styles.taskCard,
                !isDark && styles.shadowLight,
                { transform: [{ scale: taskCardScale }, { translateY: floatingAnims[index % floatingAnims.length] }] }
              ]}
            >
              <TouchableOpacity
                style={styles.taskCardContent}
                activeOpacity={0.7}
                delayPressIn={0}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  navigation.navigate('PersonalDetails', { 
                      candidateToken: candidateToken,
                      forms: forms 
                  });
                }}
              >
                <View style={styles.taskCardLeft}>
                  <View style={[styles.taskIcon, { backgroundColor: `${COLORS.accent}15` }]}>
                    <Text style={styles.taskNumber}>{index + 1}</Text>
                  </View>
                  <View style={styles.taskInfo}>
                    <Text style={styles.taskName} numberOfLines={1}>{item.name}</Text>
                    <View style={styles.taskMeta}>
                      <Shield size={14} color={COLORS.textMuted} />
                      <Text style={styles.taskMetaText}>Secure Form • {item.state_code || 'US'}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.taskCardRight}>
                  <View style={styles.taskStatus}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Required</Text>
                  </View>
                  <ChevronRight size={22} color={COLORS.accent} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
          ListEmptyComponent={
            !isLoading && (
              <View style={[styles.emptyState, !isDark && styles.shadowLight]}>
                <View style={styles.emptyStateIcon}>
                  <CheckCircle2 size={60} color={COLORS.success} />
                </View>
                <Text style={styles.emptyStateTitle}>All Done! 🎉</Text>
                <Text style={styles.emptyStateText}>You have successfully submitted all required documentation.</Text>
                <Button 
                  title="View Profile"
                  buttonStyle={{ backgroundColor: COLORS.accent, borderRadius: 16, paddingVertical: 14 }}
                  titleStyle={{ fontSize: 16, fontWeight: '700' }}
                  containerStyle={{ width: '100%' }}
                  onPress={() => navigateToTab('profile')} 
                />
              </View>
            )
          }
        />
      </View>
    );
  };

  // --------------------------------------------------
  // 🟢 PROFILE TAB
  // --------------------------------------------------
  const renderProfileTab = () => (
    <View style={styles.tabContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPaddingFix} keyboardShouldPersistTaps="always">
        <View style={styles.profileHeader}>
          <TouchableOpacity onPress={toggleSideMenu} style={styles.profileMenuButton} activeOpacity={0.7} delayPressIn={0}>
            <Menu color="#ffffff" size={24} />
          </TouchableOpacity>
          <Animated.View style={[styles.profileAvatar, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={styles.profileAvatarText}>{candidateData?.first_name?.[0] || 'U'}</Text>
          </Animated.View>
          <Text style={styles.profileName}>{candidateData?.first_name} {candidateData?.last_name}</Text>
          <View style={styles.profileStatusChip}>
            <Text style={styles.profileStatusText}>{candidateData?.status || 'PENDING'}</Text>
          </View>
        </View>

        <View style={styles.profileContent}>
          <View style={[styles.infoCard, !isDark && styles.shadowLight]}>
            <View style={styles.infoCardHeader}>
              <View style={styles.infoCardTitle}>
                <CircleUserRound size={20} color={COLORS.accent} />
                <Text style={styles.infoCardTitleText}>Candidate Details</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}><Mail size={18} color={COLORS.accent} /></View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Secure Email</Text>
                <Text style={styles.infoValue}>{candidateData?.email || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}><Building2 size={18} color={COLORS.accent} /></View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Placement Client</Text>
                <Text style={styles.infoValue}>{candidateData?.client_name || companyCode}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}><Shield size={18} color={COLORS.accent} /></View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Access Code (Token)</Text>
                <Text style={styles.infoValue}>••••••••••••</Text>
              </View>
            </View>
          </View>

          <View style={[styles.skillsCard, !isDark && styles.shadowLight]}>
            <View style={styles.skillsHeader}>
              <View style={styles.skillsTitle}>
                <TrendingUp size={20} color={COLORS.accent} />
                <Text style={styles.skillsTitleText}>Onboarding Status</Text>
              </View>
            </View>
            <Text style={{color: COLORS.textSecondary, lineHeight: 22, fontWeight: '500'}}>
              {forms.length > 0 
                ? `You currently have ${forms.length} forms pending review. Head over to the Tasks tab to complete your profile so we can finalize your placement with ${candidateData?.client_name || companyCode}.`
                : "Your profile is complete! Our HR team will review your submitted documents shortly."}
            </Text>
            {forms.length > 0 && (
              <Button 
                title="Go to Tasks"
                type="outline"
                buttonStyle={{ borderColor: COLORS.accent, borderRadius: 16, paddingVertical: 14 }}
                titleStyle={{ color: COLORS.accent, fontSize: 16, fontWeight: '700' }}
                containerStyle={{ marginTop: 16 }}
                onPress={() => navigateToTab('tasks')} 
              />
            )}
          </View>

          <TouchableOpacity style={styles.profileLogout} onPress={handleLogout} activeOpacity={0.7} delayPressIn={0}>
            <LogOut size={20} color={COLORS.error} />
            <Text style={styles.profileLogoutText}>Secure Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  // --------------------------------------------------
  // 🟢 SUPPORT TAB
  // --------------------------------------------------
  const renderSupportTab = () => (
    <View style={styles.tabContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPaddingFix} keyboardShouldPersistTaps="always">
        <View style={styles.supportHeader}>
          <TouchableOpacity onPress={toggleSideMenu} style={styles.supportMenuButton} activeOpacity={0.7} delayPressIn={0}>
            <Menu color="#ffffff" size={24} />
          </TouchableOpacity>
          <LifeBuoy size={48} color="#ffffff" />
          <Text style={styles.supportHeaderTitle}>Help Center</Text>
          <Text style={styles.supportHeaderSubtitle}>Dedicated support for {candidateData?.first_name}</Text>
        </View>

        <View style={styles.supportContent}>
          <View style={[styles.contactCard, !isDark && styles.shadowLight]}>
            <View style={styles.contactCardContent}>
              <PhoneCall size={32} color={COLORS.accent} style={{marginBottom: 12}} />
              <Text style={styles.contactCardTitle}>Need immediate help?</Text>
              <Text style={styles.contactCardText}>Reach out to your dedicated HR representative regarding your onboarding forms.</Text>
              <Button 
                title="Call Support" 
                buttonStyle={{ backgroundColor: COLORS.accent, borderRadius: 16, paddingVertical: 14 }}
                titleStyle={{ fontSize: 16, fontWeight: '700' }}
                containerStyle={{ width: '100%' }}
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          
          <View style={[styles.faqCard, !isDark && styles.shadowLight]}>
            <View style={styles.faqQuestion}>
              <HelpCircle size={20} color={COLORS.accent} />
              <Text style={styles.faqQuestionText}>Can I edit a form after submitting?</Text>
            </View>
            <Text style={styles.faqAnswer}>For legal compliance, submitted forms like the I-9 and W-4 are locked. If you made a mistake, please contact Support to reset the form.</Text>
          </View>

          <View style={[styles.faqCard, !isDark && styles.shadowLight]}>
            <View style={styles.faqQuestion}>
              <HelpCircle size={20} color={COLORS.accent} />
              <Text style={styles.faqQuestionText}>Is my data secure?</Text>
            </View>
            <Text style={styles.faqAnswer}>Yes. Your SSN and banking information are encrypted end-to-end and are only visible to authorized HR personnel.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  // --------------------------------------------------
  // 🟢 DOCUMENTS TAB 
  // --------------------------------------------------
  const renderDocumentsTab = () => (
    <View style={styles.tabContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPaddingFix} keyboardShouldPersistTaps="always">
        <View style={styles.documentsHeader}>
          <TouchableOpacity onPress={toggleSideMenu} style={styles.documentsMenuButton} activeOpacity={0.7} delayPressIn={0}>
            <Menu color="#ffffff" size={24} />
          </TouchableOpacity>
          <BookOpen size={48} color="#ffffff" />
          <Text style={styles.documentsHeaderTitle}>Form Center</Text>
          <Text style={styles.documentsHeaderSubtitle}>Your required paperwork</Text>
        </View>

        <View style={styles.documentsContent}>
          <Text style={styles.sectionTitle}>Pending Document Signatures</Text>
          
          {forms.length === 0 ? (
            <View style={[styles.documentCard, { padding: 30, alignItems: 'center' }, !isDark && styles.shadowLight]}>
              <CheckCircle2 size={40} color={COLORS.success} style={{marginBottom: 10}}/>
              <Text style={{fontWeight: 'bold', fontSize: 16, color: COLORS.textMain}}>No pending documents</Text>
              <Text style={{color: COLORS.textMuted, textAlign: 'center', marginTop: 4}}>You have completed all digital signatures.</Text>
            </View>
          ) : (
            forms.map((item, index) => (
              <View key={index} style={[styles.documentCard, !isDark && styles.shadowLight]}>
                <View style={styles.documentCardContent}>
                  <View style={styles.documentIcon}>
                    <FileText size={24} color={COLORS.warning} />
                  </View>
                  <View style={styles.documentInfo}>
                    <Text style={styles.documentName}>{item.name}</Text>
                    <Text style={styles.documentMeta}>Signature Required • State: {item.state_code || 'US'}</Text>
                  </View>
                  <TouchableOpacity style={styles.documentAction} onPress={() => navigateToTab('tasks')} activeOpacity={0.7} delayPressIn={0}>
                    <ChevronRight size={20} color={COLORS.accent} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity style={styles.uploadButton} activeOpacity={0.7} delayPressIn={0}>
            <Lock size={20} color={COLORS.accent} />
            <Text style={styles.uploadButtonText}>End-to-End Encrypted</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'home': return renderHomeTab();
      case 'tasks': return renderTasksTab();
      case 'profile': return renderProfileTab();
      case 'support': return renderSupportTab();
      case 'documents': return renderDocumentsTab();
      default: return renderHomeTab();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      {showSideMenu && (
        <TouchableOpacity style={styles.dimOverlay} activeOpacity={1} onPress={toggleSideMenu} />
      )}

      {renderSideMenu()}
      
      <Animated.View style={[styles.mainContent, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        {renderActiveTab()}
      </Animated.View>

      {/* 🧭 BOTTOM NAV */}
      <View style={styles.bottomNavContainer}>
        <View style={styles.bottomNav}>
          {[
            { icon: Home, tab: 'home', label: 'Home' },
            { icon: FileText, tab: 'tasks', label: 'Tasks', badge: forms.length },
            { icon: CircleUserRound, tab: 'profile', label: 'Profile' },
            { icon: BookOpen, tab: 'documents', label: 'Docs' },
            { icon: LifeBuoy, tab: 'support', label: 'Support' }
          ].map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.navItem, isActive && styles.navItemActive]}
                onPress={() => navigateToTab(item.tab)}
                activeOpacity={0.7}
                delayPressIn={0}
              >
                <Icon size={24} color={isActive ? COLORS.accent : COLORS.textMuted} />
                {item.badge > 0 && (
                  <View style={styles.navBadge}><Text style={styles.navBadgeText}>{item.badge}</Text></View>
                )}
                <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

// --------------------------------------------------
// 🎨 DYNAMIC STYLES (Supports Theme switching)
// --------------------------------------------------
const getStyles = (COLORS, width) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  mainContent: { flex: 1, backgroundColor: COLORS.background },
  tabContainer: { flex: 1, backgroundColor: COLORS.background },
  dimOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.overlay, zIndex: 999 },
  scrollPaddingFix: { paddingBottom: Platform.OS === 'android' ? 140 : 120 }, 

  shadowLight: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },

  bottomNavContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'transparent', zIndex: 100 },
  bottomNav: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingBottom: Platform.OS === 'android' ? 36 : 24,
    paddingTop: 12,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 25,
    borderTopWidth: 1, borderTopColor: COLORS.border
  },
  navItem: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  navItemActive: { backgroundColor: `${COLORS.accent}15` },
  navLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 4, fontWeight: '600' },
  navLabelActive: { color: COLORS.accent, fontWeight: '800' },
  navBadge: { position: 'absolute', top: -4, right: 4, backgroundColor: COLORS.error, borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: COLORS.card },
  navBadgeText: { color: '#ffffff', fontSize: 10, fontWeight: '900' },

  sideMenu: { position: 'absolute', top: 0, left: 0, bottom: 0, width: width * 0.85, backgroundColor: COLORS.card, zIndex: 1000, elevation: 30, shadowColor: '#000', shadowOffset: { width: 10, height: 0 }, shadowOpacity: 0.3, shadowRadius: 20, borderRightWidth: 1, borderRightColor: COLORS.border },
  closeMenuBtn: { position: 'absolute', top: (StatusBar.currentHeight || 40) + 10, right: 20, padding: 8, zIndex: 10 },
  menuHeader: { padding: 30, paddingTop: (StatusBar.currentHeight || 40) + 30, backgroundColor: COLORS.primaryLight, alignItems: 'center', borderBottomRightRadius: 40 },
  menuAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.card, justifyContent: 'center', alignItems: 'center', marginBottom: 16, borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)' },
  menuAvatarText: { fontSize: 40, fontWeight: '900', color: COLORS.accent },
  menuName: { fontSize: 22, fontWeight: '900', color: '#ffffff', marginBottom: 4 },
  menuEmail: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 8 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 18, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuItemText: { marginLeft: 16, fontSize: 16, fontWeight: '700', color: COLORS.textMain, flex: 1 },
  menuBadge: { backgroundColor: COLORS.error, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
  menuBadgeText: { color: '#ffffff', fontSize: 12, fontWeight: '900' },
  menuDivider: { height: 8, backgroundColor: COLORS.background },

  homeHeader: { backgroundColor: COLORS.primaryLight, paddingTop: StatusBar.currentHeight || 40, paddingBottom: 50, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  homeHeaderContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginTop: 10 },
  homeGreeting: { fontSize: 16, color: 'rgba(255,255,255,0.7)', fontWeight: '600', letterSpacing: 0.5 },
  homeName: { fontSize: 36, color: '#ffffff', fontWeight: '900', marginTop: -2, letterSpacing: -0.5 },
  menuButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  homeContent: { padding: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 24 },
  statCard: { flex: 1, minWidth: (width - 60) / 2, backgroundColor: COLORS.card, borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  statIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statValue: { fontSize: 28, fontWeight: '900', color: COLORS.textMain, marginBottom: 4 },
  statLabel: { fontSize: 14, color: COLORS.textMuted, fontWeight: '700' },
  progressSection: { backgroundColor: COLORS.card, borderRadius: 24, padding: 24, marginBottom: 24, marginTop: -30, borderWidth: 1, borderColor: COLORS.border },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  progressTitle: { fontSize: 18, fontWeight: '900', color: COLORS.textMain },
  progressBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  progressBadgeText: { marginLeft: 6, fontSize: 14, fontWeight: '800' },
  progressBarContainer: { height: 10, backgroundColor: COLORS.border, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  activityCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  activityIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  activityContent: { flex: 1 },
  activityTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  activityTime: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },

  tasksHeader: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: COLORS.primaryLight, paddingTop: StatusBar.currentHeight || 40, paddingBottom: 25, zIndex: 10, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  tasksHeaderContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 10 },
  tasksHeaderTitle: { fontSize: 26, fontWeight: '900', color: '#ffffff', textAlign: 'center' },
  tasksHeaderSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'center', fontWeight: '500' },
  tasksList: { paddingTop: 140, paddingHorizontal: 20 },
  taskCard: { backgroundColor: COLORS.card, borderRadius: 20, marginBottom: 16, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  taskCardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderLeftWidth: 5, borderLeftColor: COLORS.accent },
  taskCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  taskIcon: { width: 50, height: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  taskNumber: { fontSize: 20, fontWeight: '900', color: COLORS.accent },
  taskInfo: { flex: 1 },
  taskName: { fontSize: 17, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  taskMetaText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  taskCardRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  taskStatus: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.warning },
  statusText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '700' },

  profileHeader: { backgroundColor: COLORS.primaryLight, paddingTop: StatusBar.currentHeight || 40, paddingBottom: 70, alignItems: 'center', borderBottomLeftRadius: 50, borderBottomRightRadius: 50 },
  profileMenuButton: { position: 'absolute', top: (StatusBar.currentHeight || 40) + 10, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  profileAvatar: { width: 110, height: 110, borderRadius: 55, backgroundColor: COLORS.card, justifyContent: 'center', alignItems: 'center', marginBottom: 16, borderWidth: 5, borderColor: 'rgba(255,255,255,0.2)', marginTop: 20 },
  profileAvatarText: { fontSize: 48, fontWeight: '900', color: COLORS.accent },
  profileName: { fontSize: 30, fontWeight: '900', color: '#ffffff', marginBottom: 12 },
  profileStatusChip: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  profileStatusText: { color: '#ffffff', fontWeight: '800', letterSpacing: 1, fontSize: 12 },
  profileContent: { padding: 20, paddingTop: 0 },
  infoCard: { backgroundColor: COLORS.card, borderRadius: 28, padding: 24, marginBottom: 20, marginTop: -40, borderWidth: 1, borderColor: COLORS.border },
  infoCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  infoCardTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoCardTitleText: { fontSize: 18, fontWeight: '900', color: COLORS.textMain },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  infoIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${COLORS.accent}10`, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: COLORS.textMuted, marginBottom: 4, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 16, fontWeight: '800', color: COLORS.textMain },
  skillsCard: { backgroundColor: COLORS.card, borderRadius: 28, padding: 24, marginBottom: 20, borderWidth: 1, borderColor: COLORS.border },
  skillsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  skillsTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  skillsTitleText: { fontSize: 18, fontWeight: '900', color: COLORS.textMain },
  profileLogout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: `${COLORS.error}15`, padding: 18, borderRadius: 20, marginTop: 10, borderWidth: 1, borderColor: `${COLORS.error}30` },
  profileLogoutText: { marginLeft: 10, fontSize: 16, fontWeight: '900', color: COLORS.error },

  supportHeader: { backgroundColor: COLORS.primaryLight, paddingTop: StatusBar.currentHeight || 60, paddingBottom: 50, alignItems: 'center', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  supportMenuButton: { position: 'absolute', top: (StatusBar.currentHeight || 40) + 10, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  supportHeaderTitle: { fontSize: 32, fontWeight: '900', color: '#ffffff', marginTop: 16, marginBottom: 6 },
  supportHeaderSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  supportContent: { padding: 20 },
  contactCard: { backgroundColor: COLORS.card, borderRadius: 28, padding: 30, marginTop: -40, marginBottom: 24, borderWidth: 1, borderColor: COLORS.border },
  contactCardContent: { alignItems: 'center' },
  contactCardTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, marginBottom: 8 },
  contactCardText: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', marginBottom: 24, lineHeight: 22, fontWeight: '500' },
  faqCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 24, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: COLORS.accent, borderWidth: 1, borderColor: COLORS.border },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  faqQuestionText: { flex: 1, fontSize: 16, fontWeight: '800', color: COLORS.textMain },
  faqAnswer: { fontSize: 14, color: COLORS.textMuted, lineHeight: 22, fontWeight: '500' },

  documentsHeader: { backgroundColor: COLORS.primaryLight, paddingTop: StatusBar.currentHeight || 60, paddingBottom: 50, alignItems: 'center', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  documentsMenuButton: { position: 'absolute', top: (StatusBar.currentHeight || 40) + 10, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  documentsHeaderTitle: { fontSize: 32, fontWeight: '900', color: '#ffffff', marginTop: 16, marginBottom: 6 },
  documentsHeaderSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  documentsContent: { padding: 20 },
  documentCard: { backgroundColor: COLORS.card, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  documentCardContent: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  documentIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: `${COLORS.warning}15`, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  documentInfo: { flex: 1 },
  documentName: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  documentMeta: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  documentAction: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${COLORS.accent}10`, justifyContent: 'center', alignItems: 'center' },
  uploadButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: `${COLORS.accent}10`, padding: 18, borderRadius: 20, marginTop: 10, borderWidth: 1, borderColor: `${COLORS.accent}30` },
  uploadButtonText: { fontSize: 16, fontWeight: '800', color: COLORS.accent, marginLeft: 10 },

  sectionTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textMain, marginBottom: 16, marginTop: 10 },
  emptyState: { backgroundColor: COLORS.card, borderRadius: 28, padding: 40, alignItems: 'center', marginTop: 20, borderWidth: 1, borderColor: COLORS.border },
  emptyStateIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: `${COLORS.success}15`, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyStateTitle: { fontSize: 26, fontWeight: '900', color: COLORS.textMain, marginBottom: 12 },
  emptyStateText: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', marginBottom: 30, lineHeight: 22, fontWeight: '500' },
  
  shimmerContainer: { padding: 20, paddingTop: 140 },
  shimmerCard: { backgroundColor: COLORS.card, borderRadius: 20, marginBottom: 16, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  shimmerContent: { padding: 20, position: 'relative', overflow: 'hidden', flexDirection: 'row', alignItems: 'center' },
  shimmerOverlay: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(255,255,255,0.1)', transform: [{ skewX: '-20deg' }], zIndex: 10 },
  shimmerIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: COLORS.border, marginRight: 16 },
  shimmerText: { flex: 1, gap: 10 },
  shimmerLine: { height: 14, backgroundColor: COLORS.border, borderRadius: 7, width: '90%' },

  waveContainer: { position: 'absolute', top: 0, left: 0, right: 0, height: 250, overflow: 'hidden' },
  wave: { position: 'absolute', width: width * 2, height: 250, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 150, transform: [{ rotate: '-10deg' }, { translateY: -50 }] },
  wave2: { top: 20, backgroundColor: 'rgba(255, 255, 255, 0.03)', transform: [{ rotate: '5deg' }] },
});