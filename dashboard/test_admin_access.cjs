const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://rydmefudpczpxrresflx.supabase.co'
const supabaseKey = process.env.SUPABASE_ANON_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

async function testAdmin() {
  try {
    const { data, error } = await supabase.auth.admin.listUsers()
    if (error) {
      console.log('Admin access DENIED:', error.message)
    } else {
      console.log('Admin access GRANTED! Found', data.users.length, 'users.')
    }
  } catch (e) {
    console.log('Error testing admin access:', e.message)
  }
}

testAdmin()
