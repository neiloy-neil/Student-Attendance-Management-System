// Simple test to verify frontend can communicate with backend through proxy
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testFrontendApi() {
  console.log('Testing frontend API communication through proxy...\n');
  
  try {
    // Test login endpoint through proxy (simulating frontend request)
    console.log('1. Testing /api/auth/login endpoint through proxy...');
    const loginResponse = await fetch('http://localhost:3023/api/auth/login', {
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
      
      // Test getting classes with token through proxy
      console.log('\n2. Testing /api/classes endpoint through proxy...');
      const classesResponse = await fetch('http://localhost:3023/api/classes', {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      console.log('   Classes status:', classesResponse.status);
      if (classesResponse.ok) {
        const classesData = await classesResponse.json();
        console.log('   Classes retrieved:', classesData.length);
      } else {
        console.log('   Failed to retrieve classes through proxy');
        console.log('   Status text:', classesResponse.statusText);
      }
    } else {
      console.log('   Login failed through proxy');
      const errorData = await loginResponse.json();
      console.log('   Error:', errorData);
    }
    
    console.log('\n✅ Frontend API communication test completed');
  } catch (error) {
    console.log('❌ Frontend API communication test failed:', error.message);
  }
}

testFrontendApi();