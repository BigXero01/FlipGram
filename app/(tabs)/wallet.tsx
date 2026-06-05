import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { usePortfolioStore, Transaction } from '@/store/portfolio-store';
import { processApplePayDeposit, processWithdraw } from '@/services/payment-service';
import { formatCurrency, formatDate } from '@/utils/formatters';

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

function TransactionRow({ tx }: { tx: Transaction }) {
  const isDeposit = tx.type === 'DEPOSIT';
  const isTradeProfit = tx.type === 'TRADE_PROFIT';
  const isTradeLoss = tx.type === 'TRADE_LOSS';

  let icon = '↓';
  let color: string = Colors.textSecondary;
  if (isDeposit) { icon = '↑'; color = Colors.profit; }
  else if (isTradeProfit) { icon = '◆'; color = Colors.profit; }
  else if (isTradeLoss) { icon = '◆'; color = Colors.loss; }

  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { borderColor: color }]}>
        <Text style={[styles.txIconText, { color }]}>{icon}</Text>
      </View>
      <View style={styles.txDetails}>
        <Text style={styles.txDesc}>{tx.description}</Text>
        <Text style={styles.txDate}>{formatDate(tx.timestamp)}</Text>
      </View>
      <Text style={[styles.txAmount, { color }]}>
        {isDeposit || isTradeProfit ? '+' : ''}{formatCurrency(tx.amount)}
      </Text>
    </View>
  );
}

function DepositModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const deposit = usePortfolioStore((s) => s.deposit);

  async function handleDeposit() {
    const num = parseFloat(amount);
    if (!num || num <= 0) { Alert.alert('Invalid Amount', 'Please enter a valid deposit amount.'); return; }
    setLoading(true);
    const result = await processApplePayDeposit(num);
    setLoading(false);
    if (result.success && result.amount) {
      deposit(result.amount);
      Alert.alert('Deposit Successful', `${formatCurrency(result.amount)} has been added to your account.`, [
        { text: 'Done', onPress: () => { setAmount(''); onClose(); } },
      ]);
    } else {
      Alert.alert('Deposit Failed', result.error ?? 'Please try again.');
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Deposit Funds</Text>
          <Text style={styles.modalSub}>No minimum. Funds available instantly.</Text>

          <View style={styles.quickAmounts}>
            {QUICK_AMOUNTS.map((a) => (
              <TouchableOpacity
                key={a}
                style={[styles.quickBtn, amount === String(a) && styles.quickBtnActive]}
                onPress={() => setAmount(String(a))}
              >
                <Text style={[styles.quickBtnText, amount === String(a) && styles.quickBtnTextActive]}>
                  ${a.toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputPrefix}>$</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter amount"
              placeholderTextColor={Colors.textMuted}
              keyboardType="decimal-pad"
              returnKeyType="done"
            />
          </View>

          <TouchableOpacity
            style={[styles.payButton, loading && { opacity: 0.6 }]}
            onPress={handleDeposit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={Colors.bgPrimary} />
            ) : (
              <>
                <Text style={styles.payIcon}>{Platform.OS === 'ios' ? '' : '💳'}</Text>
                <Text style={styles.payText}>
                  {Platform.OS === 'ios' ? 'Pay with Apple Pay' : 'Deposit Now'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function WithdrawModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { balance, withdraw } = usePortfolioStore();

  async function handleWithdraw() {
    const num = parseFloat(amount);
    if (!num || num <= 0) { Alert.alert('Invalid Amount', 'Please enter a valid withdrawal amount.'); return; }
    setLoading(true);
    const result = await processWithdraw(num, balance);
    setLoading(false);
    if (result.success && result.amount) {
      withdraw(result.amount);
      Alert.alert('Withdrawal Successful', `${formatCurrency(result.amount)} has been sent to your bank. Arrival: ${result.estimatedArrival}.`, [
        { text: 'Done', onPress: () => { setAmount(''); onClose(); } },
      ]);
    } else {
      Alert.alert('Withdrawal Failed', result.error ?? 'Please try again.');
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Withdraw Funds</Text>
          <Text style={styles.modalSub}>Instant. No minimum. No fees.</Text>
          <Text style={styles.availableLabel}>Available: <Text style={styles.availableValue}>{formatCurrency(balance)}</Text></Text>

          <View style={styles.quickAmounts}>
            {[Math.floor(balance * 0.25), Math.floor(balance * 0.5), Math.floor(balance * 0.75), Math.floor(balance)].map((a) => (
              <TouchableOpacity
                key={a}
                style={[styles.quickBtn, amount === String(a) && styles.quickBtnActive]}
                onPress={() => setAmount(String(a))}
              >
                <Text style={[styles.quickBtnText, amount === String(a) && styles.quickBtnTextActive]}>
                  ${a.toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputPrefix}>$</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter amount"
              placeholderTextColor={Colors.textMuted}
              keyboardType="decimal-pad"
            />
          </View>

          <TouchableOpacity
            style={[styles.withdrawButton, loading && { opacity: 0.6 }]}
            onPress={handleWithdraw}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? <ActivityIndicator color={Colors.textPrimary} /> : (
              <Text style={styles.withdrawText}>Withdraw Instantly</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const { balance, equity, transactions, totalDeposited, totalWithdrawn } = usePortfolioStore();

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Wallet</Text>
        <Text style={styles.subtitle}>FUNDS & TRANSACTIONS</Text>
      </View>

      {/* Balance Hero */}
      <View style={styles.balanceHero}>
        <Text style={styles.bagEmoji}>💰</Text>
        <Text style={styles.heroLabel}>AVAILABLE BALANCE</Text>
        <Text style={styles.heroBalance}>{formatCurrency(balance)}</Text>
        <View style={styles.heroRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Equity</Text>
            <Text style={styles.heroStatValue}>{formatCurrency(equity)}</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Total In</Text>
            <Text style={[styles.heroStatValue, { color: Colors.profit }]}>{formatCurrency(totalDeposited)}</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>Total Out</Text>
            <Text style={styles.heroStatValue}>{formatCurrency(totalWithdrawn)}</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.depositBtn} onPress={() => setShowDeposit(true)} activeOpacity={0.8}>
          <Text style={styles.depositBtnIcon}>↑</Text>
          <Text style={styles.depositBtnText}>Deposit</Text>
          <Text style={styles.depositBtnSub}>Apple Pay</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.withdrawBtn} onPress={() => setShowWithdraw(true)} activeOpacity={0.8}>
          <Text style={styles.withdrawBtnIcon}>↓</Text>
          <Text style={styles.withdrawBtnText}>Withdraw</Text>
          <Text style={styles.withdrawBtnSub}>Instant</Text>
        </TouchableOpacity>
      </View>

      {/* Trust Badges */}
      <View style={styles.trustRow}>
        {['No Minimums', 'Instant Settlement', 'Secure & Encrypted'].map((t) => (
          <View key={t} style={styles.trustBadge}>
            <Text style={styles.trustText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* Transaction History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transaction History</Text>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No transactions yet.</Text>
          </View>
        ) : (
          <View style={styles.txList}>
            {transactions.slice(0, 30).map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </View>
        )}
      </View>

      <DepositModal visible={showDeposit} onClose={() => setShowDeposit(false)} />
      <WithdrawModal visible={showWithdraw} onClose={() => setShowWithdraw(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontWeight: Typography.weight.bold },
  subtitle: { color: Colors.textMuted, fontSize: 9, letterSpacing: 1.5, marginTop: 1 },
  balanceHero: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.bgCard,
    gap: Spacing.sm,
  },
  bagEmoji: { fontSize: 48 },
  heroLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, letterSpacing: 2 },
  heroBalance: {
    color: Colors.textPrimary,
    fontSize: 42,
    fontWeight: Typography.weight.heavy,
    fontFamily: 'monospace',
    letterSpacing: -1,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm },
  heroStat: { alignItems: 'center', paddingHorizontal: Spacing.lg },
  heroStatLabel: { color: Colors.textMuted, fontSize: Typography.size.xs, marginBottom: 3 },
  heroStatValue: { color: Colors.textPrimary, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold, fontFamily: 'monospace' },
  heroStatDivider: { width: 1, height: 28, backgroundColor: Colors.border },
  actionRow: { flexDirection: 'row', padding: Spacing.lg, gap: Spacing.md },
  depositBtn: {
    flex: 1,
    backgroundColor: Colors.greenMatrix,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 4,
    shadowColor: Colors.greenMatrix,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  depositBtnIcon: { color: Colors.bgPrimary, fontSize: 24 },
  depositBtnText: { color: Colors.bgPrimary, fontSize: Typography.size.lg, fontWeight: Typography.weight.heavy },
  depositBtnSub: { color: Colors.bgPrimary, fontSize: Typography.size.xs, opacity: 0.7 },
  withdrawBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  withdrawBtnIcon: { color: Colors.textSecondary, fontSize: 24 },
  withdrawBtnText: { color: Colors.textPrimary, fontSize: Typography.size.lg, fontWeight: Typography.weight.heavy },
  withdrawBtnSub: { color: Colors.textMuted, fontSize: Typography.size.xs },
  trustRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.sm },
  trustBadge: { flex: 1, backgroundColor: Colors.bgCard, borderRadius: Radius.sm, paddingVertical: Spacing.xs, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  trustText: { color: Colors.textMuted, fontSize: 9, letterSpacing: 0.3, textAlign: 'center' },
  section: { marginHorizontal: Spacing.lg, marginTop: Spacing.lg },
  sectionTitle: { color: Colors.textSecondary, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold, letterSpacing: 1, textTransform: 'uppercase', marginBottom: Spacing.md },
  txList: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  txRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  txIcon: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  txIconText: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold },
  txDetails: { flex: 1 },
  txDesc: { color: Colors.textPrimary, fontSize: Typography.size.sm },
  txDate: { color: Colors.textMuted, fontSize: Typography.size.xs, marginTop: 2 },
  txAmount: { fontSize: Typography.size.md, fontWeight: Typography.weight.bold, fontFamily: 'monospace' },
  emptyState: { paddingVertical: Spacing.xl, alignItems: 'center' },
  emptyText: { color: Colors.textMuted, fontSize: Typography.size.sm },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.bgSurface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
  },
  modalHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.sm },
  modalTitle: { color: Colors.textPrimary, fontSize: Typography.size.xxl, fontWeight: Typography.weight.bold, textAlign: 'center' },
  modalSub: { color: Colors.textMuted, fontSize: Typography.size.sm, textAlign: 'center' },
  availableLabel: { color: Colors.textMuted, fontSize: Typography.size.sm, textAlign: 'center' },
  availableValue: { color: Colors.textPrimary, fontWeight: Typography.weight.bold },
  quickAmounts: { flexDirection: 'row', gap: Spacing.sm },
  quickBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickBtnActive: { borderColor: Colors.greenMatrix, backgroundColor: Colors.greenDark },
  quickBtnText: { color: Colors.textMuted, fontSize: Typography.size.sm, fontWeight: Typography.weight.semibold },
  quickBtnTextActive: { color: Colors.greenMatrix },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  inputPrefix: { color: Colors.textSecondary, fontSize: Typography.size.xl, fontWeight: Typography.weight.semibold, marginRight: Spacing.xs },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.semibold,
    paddingVertical: Spacing.md,
    fontFamily: 'monospace',
  },
  payButton: {
    backgroundColor: Colors.bgPrimary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.textSecondary,
  },
  payIcon: { color: Colors.textPrimary, fontSize: 20 },
  payText: { color: Colors.textPrimary, fontSize: Typography.size.lg, fontWeight: Typography.weight.semibold },
  withdrawButton: {
    backgroundColor: Colors.greenMatrix,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.greenMatrix,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  withdrawText: { color: Colors.bgPrimary, fontSize: Typography.size.lg, fontWeight: Typography.weight.heavy, letterSpacing: 0.5 },
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  cancelText: { color: Colors.textMuted, fontSize: Typography.size.md },
});
