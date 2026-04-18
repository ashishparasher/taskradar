import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { CheckCircle2, Zap, Hammer, Briefcase } from 'lucide-react-native';
import client from '../src/api/client';

const PLANS = [
  {
    id: 'BUMP_UP',
    name: 'Bump Up Pin',
    price: 49,
    description: 'Boost your pin to the top of the map for 24h',
    icon: <Zap size={24} color="#f97316" />,
    color: 'bg-orange-50',
    borderColor: 'border-orange-200',
    type: 'BUMP_UP'
  },
  {
    id: 'TOOL_OWNER',
    name: 'Tool Owner Pro',
    price: 199,
    description: 'Unlimited tool leads & verified badge',
    icon: <Hammer size={24} color="#3b82f6" />,
    color: 'bg-blue-50',
    borderColor: 'border-blue-200',
    type: 'SUBSCRIPTION_TOOL'
  },
  {
    id: 'CONTRACTOR_HUB',
    name: 'Contractor Hub',
    price: 1499,
    description: 'Access B2B bulk labor pins & priority support',
    icon: <Briefcase size={24} color="#8b5cf6" />,
    color: 'bg-purple-50',
    borderColor: 'border-purple-200',
    type: 'SUBSCRIPTION_CONTRACTOR'
  }
];

export default function SubscriptionScreen() {
  const handlePurchase = async (plan: any) => {
    try {
      const response = await client.post('/payments/create-order', {
        type: plan.type,
        amount: plan.price,
      });

      const order = response.data;

      Alert.alert(
        'Razorpay Checkout',
        'Order ID: ' + order.id + '\nProceed with payment of ₹' + plan.price + '?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Pay Now', 
            onPress: () => Alert.alert('Success', 'Payment simulated. Subscription activated.') 
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Could not initiate payment');
    }
  };

  return (
    <ScrollView className="flex-1 bg-white dark:bg-black p-4">
      <Text className="text-3xl font-bold dark:text-white mb-2">Upgrade TaskRadar</Text>
      <Text className="text-gray-500 mb-8">Get more leads, faster. Grow your business locally.</Text>

      {PLANS.map((plan) => (
        <TouchableOpacity
          key={plan.id}
          onPress={() => handlePurchase(plan)}
          className={"p-6 rounded-3xl mb-4 border " + plan.color + " " + plan.borderColor}
        >
          <View className="flex-row justify-between items-center mb-4">
            <View className="bg-white p-3 rounded-2xl shadow-sm">{plan.icon}</View>
            <Text className="text-2xl font-bold text-zinc-900">₹{plan.price}</Text>
          </View>
          <Text className="text-xl font-bold text-zinc-900 mb-1">{plan.name}</Text>
          <Text className="text-zinc-600 mb-4">{plan.description}</Text>
          
          <View className="flex-row items-center">
            <CheckCircle2 size={16} color="green" />
            <Text className="ml-2 text-zinc-700 text-sm font-medium">Instant Activation</Text>
          </View>
        </TouchableOpacity>
      ))}

      <View className="p-6 bg-zinc-50 dark:bg-zinc-900 rounded-3xl mb-10">
        <Text className="text-lg font-bold dark:text-white mb-2">Why upgrade?</Text>
        <Text className="text-gray-500 text-sm leading-5">
          • Subscribed users get 5x more visibility on the map.{"\n"}
          • Verified Tool Owners are 3x more likely to be contacted.{"\n"}
          • Contractor Hub users gain exclusive access to government and private infrastructure projects.
        </Text>
      </View>
    </ScrollView>
  );
}
