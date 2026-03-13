import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
    Animated,
    Alert,
    TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { isTokenExpired, logoutUser } from '../services/authService';

export default function HomeScreen({ route }) {
    const fullName = route?.params?.fullName || 'User';
    const navigation = useNavigation();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.5)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;

   //manual logout

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Yes",
                    onPress: async () => {
                        await logoutUser();
                        navigation.replace('Login');
                    }
                }
            ]
        );
    };

    useEffect(() => {
        const checkSession = async () => {
            const expired = await isTokenExpired();

            if (expired) {
                Alert.alert(
                    "Session Expired",
                    "Your session has expired. Please login again.",
                    [
                        {
                            text: "OK",
                            onPress: async () => {
                                await logoutUser();
                                navigation.replace('Signup');
                            }
                        }
                    ],
                    { cancelable: false }
                );
            }
        };

        checkSession();
    }, []);

    useEffect(() => {
        const interval = setInterval(async () => {
            const expired = await isTokenExpired();

            if (expired) {
                clearInterval(interval);

                Alert.alert(
                    "Session Expired",
                    "Your session has expired. Please login again.",
                    [
                        {
                            text: "OK",
                            onPress: async () => {
                                await logoutUser();
                                navigation.replace('Signup');
                            }
                        }
                    ],
                    { cancelable: false }
                );
            }
        }, 30000);

        return () => clearInterval(interval);
    }, []);


    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 4,
                    tension: 60,
                    useNativeDriver: true,
                }),
            ]),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />

            <View style={styles.content}>
                {/* Success Animation */}
                <Animated.View
                    style={[
                        styles.checkContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <View style={styles.checkCircle}>
                        <Text style={styles.checkMark}>✓</Text>
                    </View>
                </Animated.View>

                {/* Welcome Text */}
                <Animated.View
                    style={[
                        styles.textContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <Text style={styles.welcomeText}>Welcome 👋</Text>
                    <Text style={styles.successText}>Signup Successful</Text>
                    <View style={styles.divider} />
                    <Text style={styles.nameText}>Hi, {fullName}!</Text>
                    <Text style={styles.descText}>
                        Your account has been created successfully.
                    </Text>
                </Animated.View>

                {/* Card */}
                <Animated.View
                    style={[
                        styles.card,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <Text style={styles.cardEmoji}>🎉</Text>
                    <Text style={styles.cardText}>
                        You're all set! Start exploring the app.
                    </Text>
                </Animated.View>

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.85}
                >
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0c29',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    checkContainer: {
        marginBottom: 32,
    },
    checkCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(124, 58, 237, 0.15)',
        borderWidth: 3,
        borderColor: '#7c3aed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkMark: {
        fontSize: 48,
        color: '#7c3aed',
        fontWeight: '800',
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    welcomeText: {
        fontSize: 36,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    successText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#a78bfa',
        marginBottom: 20,
    },
    divider: {
        width: 60,
        height: 3,
        backgroundColor: '#7c3aed',
        borderRadius: 2,
        marginBottom: 20,
    },
    nameText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#e5e7eb',
        marginBottom: 8,
    },
    descText: {
        fontSize: 15,
        color: '#9ca3af',
        textAlign: 'center',
        lineHeight: 22,
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        width: '100%',
        maxWidth: 320,
    },
    cardEmoji: {
        fontSize: 40,
        marginBottom: 12,
    },
    cardText: {
        fontSize: 15,
        color: '#d1d5db',
        textAlign: 'center',
        lineHeight: 22,
    },



    logoutButton: {
        marginTop: 25,
        backgroundColor: '#ef4444',
        paddingVertical: 14,
        paddingHorizontal: 60,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    logoutButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
});