import { Heart, Cake, Sparkles, Users, Star } from 'lucide-react'

export const OCCASIONS = [
  { value: 'VALENTINES', label: "Valentine's Day", icon: 'Heart' },
  { value: 'ANNIVERSARY', label: 'Anniversary', icon: 'Star' },
  { value: 'WEDDING', label: 'Wedding', icon: 'Users' },
  { value: 'BIRTHDAY', label: 'Birthday', icon: 'Cake' },
  { value: 'JUST_BECAUSE', label: 'Just Because', icon: 'Sparkles' },
]

export const PRODUCT_CATEGORIES = [
  { value: 'bracelets', label: 'Bracelets' },
  { value: 'rings', label: 'Rings' },
  { value: 'necklaces', label: 'Necklaces' },
  { value: 'watches', label: 'Watches' },
  { value: 'keychains', label: 'Keychains' },
]

export const ORDER_STATUSES = [
  { value: 'PENDING_PAYMENT', label: 'Pending Payment', color: 'gray' },
  { value: 'PAID', label: 'Paid', color: 'blue' },
  { value: 'COD_PENDING', label: 'COD Pending', color: 'amber' },
  { value: 'PROCESSING', label: 'Processing', color: 'purple' },
  { value: 'SHIPPED', label: 'Shipped', color: 'indigo' },
  { value: 'DELIVERED', label: 'Delivered', color: 'green' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'red' },
  { value: 'REFUNDED', label: 'Refunded', color: 'orange' },
]

export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'CANCELLED', 'REFUNDED'],
  COD_PENDING: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
}

export const PAKISTAN_CITIES = [
  'Lahore', 'Faisalabad', 'Rawalpindi', 'Gujranwala', 'Multan',
  'Sialkot', 'Bahawalpur', 'Sargodha', 'Sheikhupura', 'Jhang',
  'Rahim Yar Khan', 'Gujrat', 'Kasur', 'Okara',
  'Wah Cantonment', 'Dera Ghazi Khan', 'Sahiwal', 'Hafizabad',
  'Muzaffargarh', 'Khanewal', 'Chiniot', 'Nankana Sahib',
  'Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah',
  'Mirpur Khas', 'Thatta', 'Jacobabad', 'Shikarpur', 'Khairpur',
  'Peshawar', 'Mardan', 'Mingora', 'Kohat', 'Abbottabad',
  'Mansehra', 'Dera Ismail Khan', 'Nowshera', 'Swabi', 'Charsadda',
  'Quetta', 'Turbat', 'Khuzdar', 'Hub', 'Chaman',
  'Muzaffarabad', 'Mirpur AJK', 'Rawalakot', 'Bagh',
  'Islamabad',
]

export const CITY_TO_PROVINCE: Record<string, string> = {
  'Lahore': 'Punjab', 'Faisalabad': 'Punjab', 'Rawalpindi': 'Punjab',
  'Gujranwala': 'Punjab', 'Multan': 'Punjab', 'Sialkot': 'Punjab',
  'Bahawalpur': 'Punjab', 'Sargodha': 'Punjab', 'Sheikhupura': 'Punjab',
  'Jhang': 'Punjab', 'Rahim Yar Khan': 'Punjab', 'Gujrat': 'Punjab',
  'Kasur': 'Punjab', 'Okara': 'Punjab',
  'Wah Cantonment': 'Punjab', 'Dera Ghazi Khan': 'Punjab',
  'Sahiwal': 'Punjab', 'Hafizabad': 'Punjab', 'Muzaffargarh': 'Punjab',
  'Khanewal': 'Punjab', 'Chiniot': 'Punjab', 'Nankana Sahib': 'Punjab',
  'Karachi': 'Sindh', 'Hyderabad': 'Sindh', 'Sukkur': 'Sindh',
  'Larkana': 'Sindh', 'Nawabshah': 'Sindh', 'Mirpur Khas': 'Sindh',
  'Thatta': 'Sindh', 'Jacobabad': 'Sindh', 'Shikarpur': 'Sindh',
  'Khairpur': 'Sindh',
  'Peshawar': 'Khyber Pakhtunkhwa', 'Mardan': 'Khyber Pakhtunkhwa',
  'Mingora': 'Khyber Pakhtunkhwa', 'Kohat': 'Khyber Pakhtunkhwa',
  'Abbottabad': 'Khyber Pakhtunkhwa', 'Mansehra': 'Khyber Pakhtunkhwa',
  'Dera Ismail Khan': 'Khyber Pakhtunkhwa', 'Nowshera': 'Khyber Pakhtunkhwa',
  'Swabi': 'Khyber Pakhtunkhwa', 'Charsadda': 'Khyber Pakhtunkhwa',
  'Quetta': 'Balochistan', 'Turbat': 'Balochistan', 'Khuzdar': 'Balochistan',
  'Hub': 'Balochistan', 'Chaman': 'Balochistan',
  'Muzaffarabad': 'Azad Kashmir', 'Mirpur AJK': 'Azad Kashmir',
  'Rawalakot': 'Azad Kashmir', 'Bagh': 'Azad Kashmir',
  'Islamabad': 'Islamabad Capital Territory',
}

export type ShippingZoneValue =
  | 'LAHORE' | 'OTHER_PUNJAB' | 'KARACHI' | 'OTHER_SINDH'
  | 'KPK' | 'BALOCHISTAN' | 'AJK' | 'OTHER'

export const CITY_TO_ZONE: Record<string, ShippingZoneValue> = {
  'Lahore': 'LAHORE',
  'Faisalabad': 'OTHER_PUNJAB', 'Rawalpindi': 'OTHER_PUNJAB',
  'Islamabad': 'OTHER_PUNJAB', 'Gujranwala': 'OTHER_PUNJAB',
  'Multan': 'OTHER_PUNJAB', 'Sialkot': 'OTHER_PUNJAB',
  'Bahawalpur': 'OTHER_PUNJAB', 'Sargodha': 'OTHER_PUNJAB',
  'Sheikhupura': 'OTHER_PUNJAB', 'Jhang': 'OTHER_PUNJAB',
  'Rahim Yar Khan': 'OTHER_PUNJAB', 'Gujrat': 'OTHER_PUNJAB',
  'Kasur': 'OTHER_PUNJAB', 'Okara': 'OTHER_PUNJAB',
  'Wah Cantonment': 'OTHER_PUNJAB', 'Dera Ghazi Khan': 'OTHER_PUNJAB',
  'Sahiwal': 'OTHER_PUNJAB', 'Hafizabad': 'OTHER_PUNJAB',
  'Muzaffargarh': 'OTHER_PUNJAB', 'Khanewal': 'OTHER_PUNJAB',
  'Chiniot': 'OTHER_PUNJAB', 'Nankana Sahib': 'OTHER_PUNJAB',
  'Karachi': 'KARACHI',
  'Hyderabad': 'OTHER_SINDH', 'Sukkur': 'OTHER_SINDH',
  'Larkana': 'OTHER_SINDH', 'Nawabshah': 'OTHER_SINDH',
  'Mirpur Khas': 'OTHER_SINDH', 'Thatta': 'OTHER_SINDH',
  'Jacobabad': 'OTHER_SINDH', 'Shikarpur': 'OTHER_SINDH',
  'Khairpur': 'OTHER_SINDH',
  'Peshawar': 'KPK', 'Mardan': 'KPK', 'Mingora': 'KPK',
  'Kohat': 'KPK', 'Abbottabad': 'KPK', 'Mansehra': 'KPK',
  'Dera Ismail Khan': 'KPK', 'Nowshera': 'KPK',
  'Swabi': 'KPK', 'Charsadda': 'KPK',
  'Quetta': 'BALOCHISTAN', 'Turbat': 'BALOCHISTAN',
  'Khuzdar': 'BALOCHISTAN', 'Hub': 'BALOCHISTAN', 'Chaman': 'BALOCHISTAN',
  'Muzaffarabad': 'AJK', 'Mirpur AJK': 'AJK',
  'Rawalakot': 'AJK', 'Bagh': 'AJK',
}

export const ITEMS_PER_PAGE = 10
export const MAX_REVIEW_LENGTH = 500
export const MAX_PERSONALIZATION_LENGTH = 50
export const MAX_GIFT_MESSAGE_LENGTH = 150
export const COD_FEE_DEFAULT = 50
export const FREE_SHIPPING_THRESHOLD = 2000
export const BCRYPT_ROUNDS = 12
