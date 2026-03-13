import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert
} from "react-native";

const COUNTRY_CODES = [
  { code: "+1", country: "🇺🇸 United States" },
  { code: "+44", country: "🇬🇧 United Kingdom" },
  { code: "+91", country: "🇮🇳 India" },
  { code: "+61", country: "🇦🇺 Australia" },
  { code: "+81", country: "🇯🇵 Japan" },
  { code: "+49", country: "🇩🇪 Germany" },
  { code: "+33", country: "🇫🇷 France" },
  { code: "+86", country: "🇨🇳 China" },
  { code: "+55", country: "🇧🇷 Brazil" },
  { code: "+971", country: "🇦🇪 UAE" },
  { code: "+65", country: "🇸🇬 Singapore" },
  { code: "+82", country: "🇰🇷 South Korea" },
  { code: "+39", country: "🇮🇹 Italy" },
  { code: "+34", country: "🇪🇸 Spain" },
  { code: "+7", country: "🇷🇺 Russia" }
];

export default function LoginScreen({ navigation }) {

  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCountryCode, setSelectedCountryCode] = useState(COUNTRY_CODES[2]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  /* PHONE VALIDATION */

  const validatePhoneByCountry = (code, number) => {
    const digits = number.replace(/\D/g, "");

    switch (code) {
      case "+91": return /^[6-9]\d{9}$/.test(digits);
      case "+1": return /^\d{10}$/.test(digits);
      case "+44": return /^\d{10,11}$/.test(digits);
      case "+61": return /^4\d{8}$/.test(digits);
      default: return digits.length >= 8;
    }
  };

  const validate = () => {

    const newErrors = {};

    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number required";
    }
    else if (!validatePhoneByCountry(selectedCountryCode.code, phoneNumber)) {
      newErrors.phoneNumber = "Invalid phone number";
    }

    if (!password) {
      newErrors.password = "Password required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {

    if (!validate()) return;

    const fullPhone = selectedCountryCode.code + phoneNumber;

    console.log("Login Request:");
    console.log("Phone:", fullPhone);
    console.log("Password:", password);

    /* backend integration later */

    navigation.navigate("Home");
  };

  const renderCountryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.countryItem}
      onPress={() => {
        setSelectedCountryCode(item);
        setShowCountryPicker(false);
      }}
    >
      <Text style={styles.countryItemText}>{item.country}</Text>
      <Text style={styles.countryItemCode}>{item.code}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >

        <ScrollView contentContainerStyle={styles.scrollContent}>

          <View style={styles.headerSection}>
            <Text style={styles.emoji}>🔐</Text>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>
              Login with your phone and password
            </Text>
          </View>

          <View style={styles.formSection}>

            {/* PHONE */}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>

              <View style={styles.phoneRow}>

                <TouchableOpacity
                  style={styles.countryCodeButton}
                  onPress={() => setShowCountryPicker(true)}
                >
                  <Text style={styles.countryCodeText}>
                    {selectedCountryCode.code}
                  </Text>
                </TouchableOpacity>

                <View style={[styles.inputContainer, styles.phoneInput]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Phone number"
                    placeholderTextColor="#6b7280"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                    maxLength={15}
                  />
                </View>

              </View>

              {errors.phoneNumber && (
                <Text style={styles.errorText}>⚠️ {errors.phoneNumber}</Text>
              )}

            </View>

            {/* PASSWORD */}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>

              <View style={[styles.inputContainer, errors.password && styles.inputError]}>

                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter password"
                  placeholderTextColor="#6b7280"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Text style={styles.eyeIcon}>
                    {showPassword ? "🙈" : "👁️"}
                  </Text>
                </TouchableOpacity>

              </View>

              {errors.password && (
                <Text style={styles.errorText}>⚠️ {errors.password}</Text>
              )}

            </View>

            {/* LOGIN BUTTON */}

            <TouchableOpacity
              style={styles.signupButton}
              onPress={handleLogin}
            >
              <Text style={styles.signupButtonText}>Login →</Text>
            </TouchableOpacity>

            {/* SIGNUP LINK */}

            <TouchableOpacity
              onPress={() => navigation.replace("Signup")}
              style={{ marginTop: 20 }}
            >
              <Text style={{ color: "#9ca3af", textAlign: "center" }}>
                New user? <Text style={{ color: "#7c3aed" }}>Signup</Text>
              </Text>
            </TouchableOpacity>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

      {/* COUNTRY PICKER */}

      <Modal visible={showCountryPicker} transparent animationType="slide">

        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <FlatList
              data={COUNTRY_CODES}
              keyExtractor={(item) => item.code}
              renderItem={renderCountryItem}
            />

          </View>
        </View>

      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({

container:{flex:1,backgroundColor:"#0f0c29"},
keyboardView:{flex:1},

scrollContent:{flexGrow:1,paddingHorizontal:24,paddingBottom:40},

headerSection:{alignItems:"center",paddingTop:50,paddingBottom:30},

emoji:{fontSize:48,marginBottom:12},

title:{fontSize:32,fontWeight:"800",color:"#ffffff",marginBottom:8},

subtitle:{fontSize:15,color:"#9ca3af",textAlign:"center"},

formSection:{
backgroundColor:"rgba(255,255,255,0.05)",
borderRadius:24,
padding:24,
borderWidth:1,
borderColor:"rgba(255,255,255,0.08)"
},

inputGroup:{marginBottom:20},

label:{fontSize:14,fontWeight:"600",color:"#d1d5db",marginBottom:8},

phoneRow:{flexDirection:"row",alignItems:"center"},

countryCodeButton:{
backgroundColor:"rgba(255,255,255,0.07)",
borderRadius:14,
paddingHorizontal:14,
height:54,
justifyContent:"center",
borderWidth:1.5,
borderColor:"rgba(255,255,255,0.1)",
marginRight:10
},

countryCodeText:{fontSize:16,color:"#f3f4f6",fontWeight:"600"},

inputContainer:{
flexDirection:"row",
alignItems:"center",
backgroundColor:"rgba(255,255,255,0.07)",
borderRadius:14,
paddingHorizontal:16,
height:54,
borderWidth:1.5,
borderColor:"rgba(255,255,255,0.1)"
},

phoneInput:{flex:1},

input:{flex:1,fontSize:16,color:"#f3f4f6"},

eyeButton:{padding:8},

eyeIcon:{fontSize:18},

errorText:{color:"#f87171",fontSize:13,marginTop:6},

signupButton:{
backgroundColor:"#7c3aed",
borderRadius:14,
height:56,
alignItems:"center",
justifyContent:"center",
marginTop:12
},

signupButtonText:{color:"#fff",fontSize:18,fontWeight:"700"},

modalOverlay:{
flex:1,
backgroundColor:"rgba(0,0,0,0.7)",
justifyContent:"flex-end"
},

modalContent:{
backgroundColor:"#1a1735",
borderTopLeftRadius:24,
borderTopRightRadius:24,
maxHeight:"60%"
},

countryItem:{
flexDirection:"row",
justifyContent:"space-between",
padding:16
},

countryItemText:{color:"#e5e7eb",fontSize:16},

countryItemCode:{color:"#9ca3af",fontSize:16}

});