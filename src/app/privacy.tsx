import { AccordionRow } from '@/components/ui/AccordionRow';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAppSettings } from '@/hooks/useAppSettings';
import { usePromoPeriod } from '@/hooks/usePromoPeriod';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

/**
 * Privacy Policy & Terms Screen
 *
 * Official policy document laid out as:
 * - Navy hero banner (governing law, last-updated date)
 * - "Jump to" chips that scroll to each section
 * - Four numbered policy sections in cards
 * - Single-open FAQ accordion
 *
 * Opened from:
 * - Account screen "Privacy Policy & Terms" navigation row
 *
 * Sign up uses its own shorter version instead (components/auth/TermsSheet).
 */

type IconName = keyof typeof Ionicons.glyphMap;
type Tone = 'primary' | 'accent' | 'success' | 'neutral';
type SectionId = 'data' | 'location' | 'stamps' | 'rights' | 'faqs';

const TONES: Record<Tone, { background: string; icon: string }> = {
  primary: { background: colors.primaryTint, icon: colors.primary },
  accent: { background: colors.accentTint, icon: colors.accent },
  success: { background: colors.successLight, icon: colors.success },
  neutral: { background: colors.surface, icon: colors.textSecondary },
};

const JUMP_LINKS: { id: SectionId; label: string }[] = [
  { id: 'data', label: 'Data privacy' },
  { id: 'location', label: 'Location' },
  { id: 'stamps', label: 'Stamps & rewards' },
  { id: 'rights', label: 'Your rights' },
  { id: 'faqs', label: 'FAQs' },
];

const CONTACT_EMAIL = 'cavitetourism@gmail.com';

const POLICY_FAQS = [
  {
    id: 'offline',
    question: 'Can I use my stamp rewards offline?',
    answer:
      'Stamps already verified and minted in your passport ledger remain visible offline. However, collecting new stamps and generating reward redemption tokens require active internet connectivity to ensure instantaneous geofence validation.',
  },
  {
    id: 'third-parties',
    question: 'Are stamps shared with commercial third parties?',
    answer:
      'Never. Tourism visit statistics are strictly aggregated and anonymized for provincial infrastructure planning. No individual visit profile is sold, leased, or transmitted to commercial marketing vendors.',
  },
  {
    id: 'delete-account',
    question: 'How do I permanently delete my account?',
    answer:
      'Go to Account > Settings & Preferences > Delete account and confirm with your password, or by choosing your Google account again if you sign in with Google. Your passport, stamps, points, reward history, stamp requests and personal details are deleted right away, and this cannot be undone. Signing up again with the same email starts a new, empty passport.',
  },
];

export default function PrivacyScreen() {
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);
  const { data: promoPeriod } = usePromoPeriod();
  const { claimCodeExpiryMinutes, redemptionLocation } = useAppSettings();
  const periodEnd = promoPeriod?.endDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  // Y offset of each section inside the content column, filled by onLayout
  const sectionOffsets = useRef<Partial<Record<SectionId, number>>>({});

  const recordOffset = (id: SectionId, event: LayoutChangeEvent) => {
    sectionOffsets.current[id] = event.nativeEvent.layout.y;
  };

  const jumpTo = (id: SectionId) => {
    const y = sectionOffsets.current[id];
    if (y !== undefined) {
      scrollViewRef.current?.scrollTo({ y, animated: true });
    }
  };

  const openUrl = async (url: string, fallback: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to open', fallback);
    }
  };

  return (
    <ScreenContainer
      scrollable={true}
      showHeader={true}
      headerTitle="Privacy & Terms"
      onBackPress={() => router.back()}
      scrollViewRef={scrollViewRef}
      testID="privacy-screen"
    >
      <StatusBar style="dark" />

      <View style={styles.container}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroBadges}>
            <View style={styles.heroBadge}>
              <Ionicons name="shield-checkmark" size={12} color={colors.background} />
              <Text style={styles.heroBadgeText}>Official policy</Text>
            </View>
          </View>
          <Text style={styles.heroTitle} accessibilityRole="header">
            Cavite Tourism Registry & Digital Passport Terms
          </Text>
          <Text style={styles.heroSubtitle}>
            Governed under Republic Act No. 10173 (Data Privacy Act of 2012).
          </Text>
          <View style={styles.heroDivider} />
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Ionicons name="time-outline" size={15} color={colors.passportFoil} />
              <Text style={styles.heroMetaText}>Last updated Nov 24, 2026</Text>
            </View>
          </View>
        </View>

        {/* Jump to section */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.jumpScroll}
          contentContainerStyle={styles.jumpRow}
        >
          {JUMP_LINKS.map((link) => (
            <Pressable
              key={link.id}
              style={({ pressed }) => [styles.jumpChip, pressed && styles.jumpChipPressed]}
              onPress={() => jumpTo(link.id)}
              accessibilityRole="button"
              accessibilityLabel={`Jump to ${link.label}`}
            >
              <Text style={styles.jumpChipText}>{link.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Section 1: Data Privacy & Collection */}
        <PolicySection
          number="01"
          icon="id-card-outline"
          tone="primary"
          title="Data Privacy & Collection"
          onLayout={(event) => recordOffset('data', event)}
        >
          <Text style={styles.body}>
            In accordance with RA 10173, the Provincial Government of Cavite collects
            minimal identity markers exclusively to issue and link your authenticated
            provincial digital traveler credentials.
          </Text>
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>What we collect</Text>
            <CheckItem>Full legal name & city or municipality (or home province or country, if outside Cavite)</CheckItem>
            <CheckItem>Email address (verified with a one-time code at sign-up)</CheckItem>
            <CheckItem>Issued passport identifier (e.g., CVT-2027-xxxxxx)</CheckItem>
          </View>
          <Callout icon="close-circle" tone="error" title="Strictly excluded">
            No biometric identifiers, iris scans, facial recognition templates, or raw
            financial instruments are ever recorded or retained by this platform.
          </Callout>
        </PolicySection>

        {/* Section 2: Geofencing & GPS */}
        <PolicySection
          number="02"
          icon="navigate-outline"
          tone="accent"
          title="Geofencing & Spot GPS"
          onLayout={(event) => recordOffset('location', event)}
        >
          <Text style={styles.body}>
            Authenticity stamps require proximity proof. When you open the camera to
            scan an authorized site QR code, one instantaneous GPS query is triggered.
          </Text>
          <View style={styles.statsGrid}>
            <StatTile
              icon="radio-outline"
              tone="accent"
              label="Boundary gate"
              value="±150 m"
              description="Tolerance radius around site landmark markers."
            />
            <StatTile
              icon="eye-off-outline"
              tone="success"
              label="Zero tracking"
              value="0 sec"
              description="Background coordinates are never polled or logged."
            />
          </View>
          <Callout icon="information-circle" tone="info">
            Coordinates are discarded immediately after cryptographic hash generation.
            No trajectory trails or user routes are retained on municipal database
            servers.
          </Callout>
        </PolicySection>

        {/* Section 3: Stamp Collection & Rewards */}
        <PolicySection
          number="03"
          icon="medal-outline"
          tone="success"
          title="Stamp Collection & Rewards"
          onLayout={(event) => recordOffset('stamps', event)}
        >
          <Text style={styles.body}>
            Digital stamps acquired inside the booklet are official tokens issued under
            tourism promotional campaigns. Fair participation guidelines apply:
          </Text>
          <View style={styles.rules}>
            <RuleItem number={1} title="Campaign eligibility period">
              {periodEnd && (
                <>
                  The current promo period runs through{' '}
                  <Text style={styles.bold}>{periodEnd}</Text>.{' '}
                </>
              )}
              Stamps and points count only within the period they were earned in. When
              a new period starts, your stamps and points reset to zero and unused
              points do not carry over. You can claim one reward per promo period.
            </RuleItem>
            {/* As generate_reward_claim and review_reward_claim work (migration 010) */}
            <RuleItem number={2} title="Single-use claim code">
              Claiming a reward gives you a 6-digit code, valid for {claimCodeExpiryMinutes}{' '}
              minutes. Tell it to the staff at the {redemptionLocation}. Each code works
              once: it&apos;s used up when the staff grant or deny it, and getting a new code
              cancels the old one.
            </RuleItem>
            {/* Only what the Tourism Office can actually do: reject a stamp request
                (review_stamp_request) or deny a claim (review_reward_claim). There's no
                way to revoke a passport. */}
            <RuleItem number={3} title="Fair play" danger>
              Collect stamps only where you really are, with your own account. Using a
              fake-GPS app, an emulator or someone else&apos;s account breaks the program&apos;s
              rules, and the Tourism Office may reject stamp requests and deny reward
              claims that rely on it.
            </RuleItem>
          </View>
        </PolicySection>

        {/* Section 4: Retention & Rights */}
        <PolicySection
          number="04"
          icon="business-outline"
          tone="neutral"
          title="Retention & Tourist Rights"
          onLayout={(event) => recordOffset('rights', event)}
        >
          <Text style={styles.body}>
            Under Section 16 of the Data Privacy Act, travelers retain full rights to
            inspect, amend, or purge registered tourist entries upon identity
            confirmation.
          </Text>
          <View style={styles.panel}>
            <View style={styles.retentionHeader}>
              <Text style={styles.panelTitle}>Retention period</Text>
              <View style={styles.retentionPill}>
                <Text style={styles.retentionPillText}>36 months</Text>
              </View>
            </View>
            <Text style={styles.panelBody}>
              Records of accounts left inactive for 36 months may be purged.
              Deleting your account under Account &gt; Settings &amp; Preferences
              removes them right away.
            </Text>
          </View>

          {/* Data Protection Office contact */}
          <View style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <Ionicons name="business" size={16} color={colors.passportFoil} />
              <Text style={styles.contactTitle}>
                Provincial Tourism & Cultural Affairs Office
              </Text>
            </View>
            <ContactRow
              icon="location-outline"
              title="4F Cavite Provincial Government Center (New Capitol Building)"
              subtitle="Trece Martires, Philippines, 4109"
            />
            <ContactRow
              icon="mail-outline"
              title={CONTACT_EMAIL}
              onPress={() =>
                openUrl(`mailto:${CONTACT_EMAIL}`, `Email us at ${CONTACT_EMAIL}.`)
              }
              accessibilityLabel={`Email us at ${CONTACT_EMAIL}`}
            />
          </View>
        </PolicySection>

        {/* FAQs */}
        <View style={styles.faqSection} onLayout={(event) => recordOffset('faqs', event)}>
          <Text style={styles.groupTitle} accessibilityRole="header">
            Frequently asked
          </Text>
          <View style={styles.card}>
            {POLICY_FAQS.map((faq, index) => (
              <Fragment key={faq.id}>
                {index > 0 && <View style={styles.faqDivider} />}
                <AccordionRow
                  title={faq.question}
                  body={faq.answer}
                  isOpen={expandedFaqId === faq.id}
                  onToggle={() =>
                    setExpandedFaqId((current) => (current === faq.id ? null : faq.id))
                  }
                />
              </Fragment>
            ))}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

// ============================================================================
// Building blocks
// ============================================================================

function IconChip({ icon, tone }: { icon: IconName; tone: Tone }) {
  const palette = TONES[tone];
  return (
    <View style={[styles.iconChip, { backgroundColor: palette.background }]}>
      <Ionicons name={icon} size={20} color={palette.icon} />
    </View>
  );
}

function PolicySection({
  number,
  icon,
  tone,
  title,
  onLayout,
  children,
}: {
  number: string;
  icon: IconName;
  tone: Tone;
  title: string;
  onLayout: (event: LayoutChangeEvent) => void;
  children: ReactNode;
}) {
  return (
    <View style={[styles.card, styles.sectionCard]} onLayout={onLayout}>
      <View style={styles.sectionHeader}>
        <IconChip icon={icon} tone={tone} />
        <View style={styles.flex}>
          <Text style={styles.sectionNumber}>Section {number}</Text>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {title}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
}

function CheckItem({ children }: { children: ReactNode }) {
  return (
    <View style={styles.checkItem}>
      <Ionicons name="checkmark-circle" size={16} color={colors.success} style={styles.lineIcon} />
      <Text style={[styles.panelBody, styles.flex]}>{children}</Text>
    </View>
  );
}

function Callout({
  icon,
  tone,
  title,
  children,
}: {
  icon: IconName;
  tone: 'info' | 'error';
  title?: string;
  children: ReactNode;
}) {
  const isError = tone === 'error';
  return (
    <View style={[styles.callout, isError ? styles.calloutError : styles.calloutInfo]}>
      <Ionicons
        name={icon}
        size={18}
        color={isError ? colors.error : colors.primary}
        style={styles.lineIcon}
      />
      <Text style={styles.calloutText}>
        {title && <Text style={styles.bold}>{title}: </Text>}
        {children}
      </Text>
    </View>
  );
}

function StatTile({
  icon,
  tone,
  label,
  value,
  description,
}: {
  icon: IconName;
  tone: Tone;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <View style={styles.statTile}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={15} color={TONES[tone].icon} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statDescription}>{description}</Text>
    </View>
  );
}

function RuleItem({
  number,
  title,
  danger,
  children,
}: {
  number: number;
  title: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.rule}>
      <View style={[styles.ruleNumber, danger && styles.ruleNumberDanger]}>
        <Text style={[styles.ruleNumberText, danger && styles.ruleNumberTextDanger]}>
          {number}
        </Text>
      </View>
      <View style={styles.flex}>
        <Text style={[styles.ruleTitle, danger && styles.ruleTitleDanger]}>{title}</Text>
        <Text style={styles.panelBody}>{children}</Text>
      </View>
    </View>
  );
}

function ContactRow({
  icon,
  title,
  subtitle,
  onPress,
  accessibilityLabel,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const content = (
    <>
      <View style={styles.contactIcon}>
        <Ionicons name={icon} size={16} color={colors.background} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.contactRowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.contactRowSubtitle}>{subtitle}</Text> : null}
      </View>
      {onPress && <Ionicons name="chevron-forward" size={16} color={colors.onPrimaryBorder} />}
    </>
  );

  if (!onPress) {
    return <View style={styles.contactRow}>{content}</View>;
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.contactRow, pressed && styles.contactRowPressed]}
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
    >
      {content}
    </Pressable>
  );
}

// ============================================================================
// Styles
// ============================================================================

const ICON_CHIP_SIZE = 36;

const styles = StyleSheet.create({
  container: {
    gap: spacing.base,
    paddingTop: spacing.base,
    paddingBottom: spacing.xl,
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    ...typography.bodyMedium,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
  },
  lineIcon: {
    marginTop: 1,
  },

  // Hero
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.onPrimaryOverlay,
    borderWidth: 1,
    borderColor: colors.onPrimaryBorder,
  },
  heroBadgeText: {
    ...typography.labelMedium,
    fontFamily: 'Inter_600SemiBold',
    color: colors.background,
  },
  heroTitle: {
    ...typography.headlineMedium,
    fontFamily: 'Inter_700Bold',
    fontWeight: '700',
    color: colors.background,
  },
  heroSubtitle: {
    ...typography.bodyMedium,
    fontFamily: 'Inter_400Regular',
    color: colors.primaryTint,
  },
  heroDivider: {
    height: 1,
    backgroundColor: colors.onPrimaryBorder,
    marginVertical: spacing.xs,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    ...typography.bodySmall,
    fontFamily: 'Inter_500Medium',
    color: colors.background,
  },

  // Jump chips (bleed to the screen edges so they scroll edge-to-edge)
  jumpScroll: {
    marginHorizontal: -spacing.base,
  },
  jumpRow: {
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  jumpChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  jumpChipPressed: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primaryTint,
  },
  jumpChipText: {
    ...typography.labelMedium,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },

  iconChip: {
    width: ICON_CHIP_SIZE,
    height: ICON_CHIP_SIZE,
    borderRadius: radii.input,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Cards / sections
  card: {
    backgroundColor: colors.background,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.card,
  },
  sectionCard: {
    padding: spacing.base,
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sectionNumber: {
    ...typography.labelSmall,
    fontFamily: 'Inter_700Bold',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionTitle: {
    ...typography.titleMedium,
    fontFamily: 'Inter_700Bold',
    fontWeight: '700',
    color: colors.text,
  },

  // Inset panel
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.input,
    padding: spacing.md,
    gap: spacing.sm,
  },
  panelTitle: {
    ...typography.labelLarge,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  panelBody: {
    ...typography.bodyMedium,
    fontFamily: 'Inter_400Regular',
    color: colors.text,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  // Callouts
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.input,
  },
  calloutInfo: {
    backgroundColor: colors.primaryTint,
  },
  calloutError: {
    backgroundColor: colors.errorTint,
  },
  calloutText: {
    ...typography.bodyMedium,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    flex: 1,
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.input,
    padding: spacing.md,
    gap: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statLabel: {
    ...typography.labelMedium,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textSecondary,
  },
  statValue: {
    ...typography.headlineLarge,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
  },
  statDescription: {
    ...typography.bodySmall,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
  },

  // Rules
  rules: {
    gap: spacing.base,
  },
  rule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  ruleNumber: {
    width: 26,
    height: 26,
    borderRadius: radii.full,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleNumberDanger: {
    backgroundColor: colors.errorTint,
  },
  ruleNumberText: {
    ...typography.labelMedium,
    fontFamily: 'Inter_700Bold',
    color: colors.accent,
  },
  ruleNumberTextDanger: {
    color: colors.error,
  },
  ruleTitle: {
    ...typography.labelLarge,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
    marginBottom: 2,
  },
  ruleTitleDanger: {
    color: colors.error,
  },

  // Retention
  retentionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  retentionPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retentionPillText: {
    ...typography.labelMedium,
    fontFamily: 'Inter_600SemiBold',
    color: colors.text,
  },

  // Contact
  contactCard: {
    backgroundColor: colors.primary,
    borderRadius: radii.input,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  contactTitle: {
    ...typography.labelLarge,
    fontFamily: 'Inter_600SemiBold',
    color: colors.background,
    flex: 1,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  contactRowPressed: {
    backgroundColor: colors.onPrimaryOverlay,
  },
  contactIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: colors.onPrimaryOverlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactRowTitle: {
    ...typography.labelLarge,
    fontFamily: 'Inter_600SemiBold',
    color: colors.background,
  },
  contactRowSubtitle: {
    ...typography.bodySmall,
    fontFamily: 'Inter_400Regular',
    color: colors.primaryTint,
  },

  // FAQs
  faqSection: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  groupTitle: {
    ...typography.labelMedium,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textSecondary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: spacing.xs,
  },
  faqDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.base,
  },
});
