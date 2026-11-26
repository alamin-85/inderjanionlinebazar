
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

import {
  createAdminProduct,
  uploadProductImage,
} from "@/services/adminProductService";

const COLORS = {
  background: "#F8FAFC",
  surface: "#FFFFFF",
  primary: "#15803D",
  text: "#172033",
  muted: "#64748B",
  border: "#E2E8F0",
  danger: "#DC2626",
};

const CATEGORIES = [
  "Grocery",
  "Fashion",
  "Electronics",
  "Beauty",
  "Home",
  "Baby & Kids",
  "Stationery",
  "Cleaning",
];

export default function AddProductScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [banglaName, setBanglaName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [badge, setBadge] = useState("");

  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select a product image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];

        if (!asset.base64) {
          Alert.alert("Error", "Could not read selected image.");
          return;
        }

        if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
          Alert.alert("Image Too Large", "Please select an image under 5MB.");
          return;
        }

        setSelectedImage(asset);
      }
    } catch {
      Alert.alert("Error", "Unable to open image gallery.");
    }
  };

  const handleAddProduct = async () => {
    if (
      !name.trim() ||
      !category ||
      !description.trim() ||
      !price.trim() ||
      !stock.trim()
    ) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    const productPrice = Number(price);
    const productStock = Number(stock);

    if (!Number.isFinite(productPrice) || productPrice <= 0) {
      Alert.alert("Invalid Price", "Enter a valid product price.");
      return;
    }

    if (
      !Number.isInteger(productStock) ||
      productStock < 0
    ) {
      Alert.alert("Invalid Stock", "Enter a valid stock quantity.");
      return;
    }

    if (!selectedImage?.base64) {
      Alert.alert("Image Required", "Please select a product image.");
      return;
    }

    setLoading(true);

    try {
      const mimeType = selectedImage.mimeType || "image/jpeg";

      const imageUrl = await uploadProductImage(
        selectedImage.base64,
        mimeType
      );

      await createAdminProduct({
        name: name.trim(),
        banglaName: banglaName.trim(),
        category,
        description: description.trim(),
        price: productPrice,
        stock: productStock,
        image: imageUrl,
        badge: badge.trim(),
        status: active ? "active" : "inactive",
      });

      Alert.alert(
        "Success",
        "Product added successfully!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Failed",
        error instanceof Error
          ? error.message
          : "Could not add product."
      );
    } finally {
      setLoading(false);
    }
  };

  const Field = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType,
    multiline = false,
  }: {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    placeholder: string;
    keyboardType?: "default" | "numeric" | "decimal-pad";
    multiline?: boolean;
  }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType || "default"}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={[
          styles.input,
          multiline && styles.multilineInput,
        ]}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View>
          <Text style={styles.headerTitle}>Add New Product</Text>
          <Text style={styles.headerSubtitle}>
            নতুন পণ্য যোগ করুন
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Product Image / পণ্যের ছবি
          </Text>

          <Pressable
            style={styles.imagePicker}
            onPress={pickImage}
          >
            {selectedImage?.uri ? (
              <Image
                source={{ uri: selectedImage.uri }}
                style={styles.previewImage}
              />
            ) : (
              <>
                <Text style={styles.imageIcon}>📸</Text>
                <Text style={styles.imageTitle}>
                  Choose Product Image
                </Text>
                <Text style={styles.imageHint}>
                  JPG, PNG or WEBP • Maximum 5MB
                </Text>
              </>
            )}
          </Pressable>

          {selectedImage && (
            <Pressable onPress={pickImage}>
              <Text style={styles.changeImage}>
                Change Image
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Basic Information
          </Text>

          <Field
            label="Product Name *"
            value={name}
            onChangeText={setName}
            placeholder="Enter product name"
          />

          <Field
            label="বাংলা নাম"
            value={banglaName}
            onChangeText={setBanglaName}
            placeholder="পণ্যের বাংলা নাম"
          />

          <Text style={styles.label}>Category *</Text>

          <View style={styles.categoryGrid}>
            {CATEGORIES.map((item) => (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.categoryButton,
                  category === item && styles.categorySelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.categorySelectedText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>

          <Field
            label="Description *"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your product..."
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Pricing & Inventory
          </Text>

          <Field
            label="Price (৳) *"
            value={price}
            onChangeText={setPrice}
            placeholder="Enter product price"
            keyboardType="decimal-pad"
          />

          <Field
            label="Stock Quantity *"
            value={stock}
            onChangeText={setStock}
            placeholder="Enter available stock"
            keyboardType="numeric"
          />

          <Field
            label="Product Badge"
            value={badge}
            onChangeText={setBadge}
            placeholder="Example: New, Popular, Sale"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.statusRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>
                Product Status
              </Text>
              <Text style={styles.statusHint}>
                {active ? "Active — Visible in shop" : "Inactive — Hidden from shop"}
              </Text>
            </View>

            <Switch
              value={active}
              onValueChange={setActive}
              trackColor={{
                false: "#CBD5E1",
                true: "#86EFAC",
              }}
              thumbColor={active ? COLORS.primary : "#FFFFFF"}
            />
          </View>
        </View>

        <Pressable
          onPress={handleAddProduct}
          disabled={loading}
          style={[
            styles.submitButton,
            loading && { opacity: 0.7 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>
              + Add Product
            </Text>
          )}
        </Pressable>

        <Text style={styles.footerText}>
          Inderjani Online Bazar • Admin Panel
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 18,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    fontSize: 32,
    color: COLORS.text,
    marginTop: -5,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  content: {
    padding: 18,
    paddingBottom: 45,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 17,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 16,
  },
  imagePicker: {
    height: 190,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#86EFAC",
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  imageIcon: {
    fontSize: 42,
    marginBottom: 10,
  },
  imageTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.primary,
  },
  imageHint: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 7,
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  changeImage: {
    color: COLORS.primary,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 12,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: "#FFFFFF",
  },
  multilineInput: {
    height: 105,
    paddingTop: 13,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 18,
    marginTop: 8,
  },
  categoryButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#FFFFFF",
  },
  categorySelected: {
    backgroundColor: "#DCFCE7",
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
  },
  categorySelectedText: {
    color: COLORS.primary,
    fontWeight: "800",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusHint: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: -10,
  },
  submitButton: {
    minHeight: 55,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  footerText: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 20,
  },
});
