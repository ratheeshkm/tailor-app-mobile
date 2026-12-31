# Tailor App Mobile (React Native)

React Native mobile app for the Tailor Order Management System. Built with Expo and TypeScript.

## Features

✅ **Implemented:**
- Supabase phone-number OTP sign-in
- Shop setup and account-scoped Supabase data
- Orders dashboard and customer list
- Device authentication when supported and enrolled
- Bottom tab navigation

🚧 **To be Implemented:**
- New Order Form with measurements
- Edit Order Screen
- Camera integration for photos
- Image upload to Cloudinary
- Search and filter functionality
- Order status management

## Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Studio (for Android emulator)
- Physical device with Expo Go app (recommended for testing)

## Installation

```bash
# Navigate to project directory
cd tailor-app-mobile

# Install dependencies
npm install

# Start the development server
npm start
```

## Configuration

### Supabase setup

1. Copy `.env.example` to `.env`. In the Supabase project dashboard, open
   **Project Settings → API** and copy the Project URL and the client-safe
   publishable key (or legacy anon key) into `EXPO_PUBLIC_SUPABASE_URL` and
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
   Never put a `service_role` or `sb_secret_` key in the app.
2. In **Authentication → Sign In / Providers**, enable **Phone** and configure
   an SMS provider. SMS OTP sign-in cannot work until a provider is configured.
3. Open **SQL Editor** and run the SQL in
   `supabase/migrations/20261231143000_initial_schema.sql` to create the tables
   and row-level security policies.
4. Restart Expo with a cleared cache after changing environment variables:
   `npx expo start -c`.

The mobile app queries Supabase directly through `src/lib/supabase.ts`; row
access is restricted by the migration's owner-based RLS policies.

## Running the App

### On iOS Simulator (Mac only)
```bash
npm run ios
```

### On Android Emulator
```bash
npm run android
```

### On Physical Device
1. Install the project's development build (required for native device-authentication support)
2. Run `npm start`
3. Scan the QR code with the installed development build

## Project Structure

```
src/
├── app/                 # Expo Router routes and layouts
│   ├── _layout.tsx      # Root stack and auth-based route protection
│   ├── index.tsx        # Initial route redirect
│   ├── (auth)/          # Login and signup routes
│   ├── (tabs)/          # Orders, customers, and new-order tabs
│   ├── customer/add.tsx
│   ├── order/[id].tsx
│   └── shop-setup.tsx
├── screens/            # App screens
│   ├── LoginScreen.tsx
│   ├── SignupScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── CustomersScreen.tsx
│   ├── AddCustomerScreen.tsx
│   ├── NewOrderScreen.tsx
│   ├── EditOrderScreen.tsx
│   └── ShopSetupScreen.tsx
├── services/           # Supabase data access
│   └── supabaseData.ts
├── types/              # TypeScript types
│   └── index.ts
└── utils/              # Utilities
    └── AuthContext.tsx
```

Expo Router uses `src/app` for file-based navigation. The existing screen components
remain in `src/screens`, and `AuthContext` continues to provide the current auth state.

## Authentication

- Phone-number OTP is provided by Supabase Auth; new users are created when
  their phone is verified.
- Native auth sessions are stored with SecureStore. Web uses AsyncStorage.
- Device authentication is an additional local app lock, not server sign-in.

## Development Tips

### Debugging
```bash
# View logs in terminal
npm start

# Use React DevTools
npm run devtools
```

### Clear Cache
```bash
expo start -c
```

### Common Issues

**1. OTP is not received:**
- Confirm the Phone provider is enabled and an SMS provider is configured in
  Supabase Authentication settings.
- Enter the full phone number including the country code (for example `+91`).

**2. Supabase reports a missing table:**
- Run the initial migration SQL from the Supabase Dashboard SQL Editor.

**3. Module not found:**
```bash
rm -rf node_modules
npm install
expo start -c
```

**4. iOS build issues:**
```bash
cd ios
pod install
cd ..
npm run ios
```

## Building for Production

After adding or changing native packages, rebuild and reinstall the development
client:

```bash
eas build --platform android --profile development
```

### Android APK
```bash
eas build --platform android --profile preview
```

### iOS IPA
```bash
eas build --platform ios --profile preview
```

Note: Requires Expo Application Services (EAS) account.

## Remaining Work

- **NewOrderScreen** - Multi-step form with:
   - Customer selection
   - Cloth type selection
   - Measurements input
   - Photo capture/upload
   - Delivery date picker
- **EditOrderScreen** - Similar to NewOrder but with pre-filled data

## Camera Integration

To add camera functionality:

```bash
npx expo install expo-camera expo-image-picker
```

Example usage:
```typescript
import * as ImagePicker from 'expo-image-picker';

const pickImage = async () => {
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
  });
  
  if (!result.canceled) {
    // Upload to Cloudinary
  }
};
```

## Contributing

1. Create a new branch for features
2. Test on both iOS and Android
3. Ensure API integration works
4. Submit PR with description

## License

MIT

## Support

For issues or questions, contact the development team.
