# Tailor App Mobile (React Native)

React Native mobile app for the Tailor Order Management System. Built with Expo and TypeScript.

## Features

✅ **Implemented:**
- User Authentication (Login/Signup)
- Orders Dashboard with list view
- Customers List with clickable phone numbers
- Bottom Tab Navigation
- API Integration with existing backend
- Pull-to-refresh functionality

🚧 **To be Implemented:**
- Shop Setup Screen
- Add Customer Form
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

### API Endpoint

Update the API URL in `src/services/api.ts`:

**For Production (Vercel):**
```typescript
const API_URL = 'https://tailor-app-nextjs.vercel.app/api';
```

**For Local Development:**
1. Find your computer's local IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`
2. Update the URL:
```typescript
const API_URL = 'http://192.168.1.X:3000/api'; // Replace X with your IP
```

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
1. Install **Expo Go** from App Store/Play Store
2. Run `npm start`
3. Scan the QR code with your phone camera (iOS) or Expo Go app (Android)

## Project Structure

```
src/
├── components/          # Reusable UI components
├── navigation/          # React Navigation setup
├── screens/            # App screens
│   ├── LoginScreen.tsx
│   ├── SignupScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── CustomersScreen.tsx
│   ├── AddCustomerScreen.tsx
│   ├── NewOrderScreen.tsx
│   ├── EditOrderScreen.tsx
│   └── ShopSetupScreen.tsx
├── services/           # API integration
│   └── api.ts
├── types/              # TypeScript types
│   └── index.ts
└── utils/              # Utilities
    └── AuthContext.tsx
```

## API Integration

The app connects to your existing Next.js backend API. All endpoints are configured in `src/services/api.ts`:

- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/orders` - Fetch all orders
- `GET /api/customers` - Fetch all customers
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order

## Authentication

- Uses JWT tokens stored in AsyncStorage
- Automatic token injection in API requests
- Protected routes with authentication context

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

**1. Can't connect to API:**
- Ensure your backend is running
- Check your API_URL configuration
- For local dev, ensure phone and computer are on same WiFi network

**2. Module not found:**
```bash
rm -rf node_modules
npm install
expo start -c
```

**3. iOS build issues:**
```bash
cd ios
pod install
cd ..
npm run ios
```

## Building for Production

### Android APK
```bash
eas build --platform android --profile preview
```

### iOS IPA
```bash
eas build --platform ios --profile preview
```

Note: Requires Expo Application Services (EAS) account.

## Next Steps

To complete the app, implement these remaining screens:

1. **ShopSetupScreen** - Shop name configuration
2. **AddCustomerScreen** - Form with name and mobile fields
3. **NewOrderScreen** - Multi-step form with:
   - Customer selection
   - Cloth type selection
   - Measurements input
   - Photo capture/upload
   - Delivery date picker
4. **EditOrderScreen** - Similar to NewOrder but with pre-filled data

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
