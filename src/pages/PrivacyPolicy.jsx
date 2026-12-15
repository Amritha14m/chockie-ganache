import React from 'react';
import PolicyPage from '../components/PolicyPage';
import { policies } from '../content/policies';

export default function PrivacyPolicy() {
  return <PolicyPage policy={policies['privacy-policy']} />;
}
