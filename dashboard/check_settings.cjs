const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Try to find Supabase credentials
const supabaseUrl = 'https://rydmefudpczpxrresflx.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSettings() {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*');
  
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Current Settings:');
    console.table(data);
  }
}

checkSettings();
