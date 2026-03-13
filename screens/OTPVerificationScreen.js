import React, { useState, useRef, useEffect } from 'react';
import { verifyOTP } from '../services/api';
import { loginUser } from '../services/authService';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Animated,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';


export default function OTPVerificationScreen({ route, navigation }) {
    const { fullName, phoneNumber } = route.params;

    const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    const inputRefs = [
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
    ];

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        setTimeout(() => {
            inputRefs[0].current?.focus();
        }, 400);
    }, []);

    const handleOtpChange = (text, index) => {
        const digit = text.replace(/[^0-9]/g, '');
        const newOtp = [...otpDigits];
        newOtp[index] = digit;
        setOtpDigits(newOtp);
        setError('');

        if (digit && index < 5) {
            inputRefs[index + 1].current?.focus();
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otpDigits[index] && index > 0) {
            inputRefs[index - 1].current?.focus();
            const newOtp = [...otpDigits];
            newOtp[index - 1] = '';
            setOtpDigits(newOtp);
        }
    };

    const triggerShake = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    const handleVerify = async () => {
      const enteredOTP = otpDigits.join('');

      if (enteredOTP.length !== 6) {
        setError('Please enter complete 6-digit OTP');
        triggerShake();
        return;
      }

      try {
        setIsVerifying(true);

        const response = await verifyOTP(phoneNumber, enteredOTP);

        console.log("VERIFY RESPONSE:", response);

        if (response.includes("SUCCESS")) {
          await loginUser(phoneNumber);

          navigation.replace('Home', { fullName });
        } else {
          setError("Invalid OTP. Please try again.");
          triggerShake();
        }

      } catch (error) {
        setError(error.message);
        triggerShake();
      } finally {
        setIsVerifying(false);
      }
    };

    const handleResendOTP = () => {
        const newOTP = Math.floor(100000 + Math.random() * 900000).toString();

        console.log('========================================');
        console.log(`📱 Resent OTP to ${phoneNumber}`);
        console.log(`🔐 New OTP: ${newOTP}`);
        console.log('========================================');

        navigation.setParams({ otp: newOTP });

        setOtpDigits(['', '', '', '', '', '']);
        setError('');
        inputRefs[0].current?.focus();
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <Animated.View
                    style={[
                        styles.content,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <View style={styles.headerSection}>
                        <Text style={styles.lockEmoji}>🔐</Text>
                        <Text style={styles.title}>Verify OTP</Text>
                        <Text style={styles.subtitle}>
                            We've sent a 6-digit verification code to
                        </Text>
                        <Text style={styles.phoneText}>{phoneNumber}</Text>
                    </View>

                    <Animated.View
                        style={[
                            styles.otpContainer,
                            { transform: [{ translateX: shakeAnim }] },
                        ]}
                    >
                        {otpDigits.map((digit, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.otpBox,
                                    digit ? styles.otpBoxFilled : null,
                                    error ? styles.otpBoxError : null,
                                ]}
                            >
                                <TextInput
                                    ref={inputRefs[index]}
                                    style={styles.otpInput}
                                    value={digit}
                                    onChangeText={(text) => handleOtpChange(text, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    keyboardType="number-pad"
                                    maxLength={1}
                                    selectTextOnFocus
                                />
                            </View>
                        ))}
                    </Animated.View>

                    {error ? (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>⚠️ {error}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity
                        style={[styles.verifyButton, isVerifying && styles.verifyButtonDisabled]}
                        onPress={handleVerify}
                        activeOpacity={0.85}
                        disabled={isVerifying}
                    >
                        <Text style={styles.verifyButtonText}>
                            {isVerifying ? 'Verifying...' : 'Verify OTP ✓'}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn't receive the code? </Text>
                        <TouchableOpacity onPress={handleResendOTP} activeOpacity={0.7}>
                            <Text style={styles.resendLink}>Resend OTP</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>
        </View>
    );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0c29',
    justifyContent: 'center',
  },
  keyboardView: { flex: 1 },
  content: { padding: 24 },
  headerSection: { alignItems: 'center', marginBottom: 30 },
  lockEmoji: { fontSize: 48, marginBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff' },
  subtitle: { color: '#9ca3af', marginTop: 10 },
  phoneText: { color: '#fff', fontWeight: '600', marginTop: 5 },

  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 30,
  },
  otpBox: {
    width: 50,
    height: 55,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxFilled: {
    borderColor: '#7c3aed',
  },
  otpBoxError: {
    borderColor: '#ef4444',
  },
  otpInput: {
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
  },

  verifyButton: {
    backgroundColor: '#7c3aed',
    height: 55,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  resendText: { color: '#9ca3af' },
  resendLink: { color: '#7c3aed', fontWeight: '600' },

  errorContainer: { alignItems: 'center', marginBottom: 10 },
  errorText: { color: '#ef4444' },
});
