// Simple test to verify API endpoints are working
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testApiEndpoints() {
  console.log('Testing API endpoints...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing /api/health endpoint...');
    const healthResponse = await fetch('http://localhost:5001/api/health');
    const healthData = await healthResponse.json();
    console.log('   Health check:', healthData);
    
    // Test login endpoint
    console.log('\n2. Testing /api/auth/login endpoint...');
    const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password123'
      })
    });
    
    console.log('   Login status:', loginResponse.status);
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('   Login successful, token received');
      
      // Test getting classes with token
      console.log('\n3. Testing /api/classes endpoint with auth...');
      const classesResponse = await fetch('http://localhost:5001/api/classes', {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      console.log('   Classes status:', classesResponse.status);
      if (classesResponse.ok) {
        const classesData = await classesResponse.json();
        console.log('   Classes retrieved:', classesData.length);
      } else {
        console.log('   Failed to retrieve classes');
      }
    } else {
      console.log('   Login failed');
      const errorData = await loginResponse.json();
      console.log('   Error:', errorData);
    }
    
    console.log('\n✅ API endpoint testing completed');
  } catch (error) {
    console.log('❌ API endpoint testing failed:', error.message);
  }
}

testApiEndpoints();