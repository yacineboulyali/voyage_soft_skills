const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://rydmefudpczpxrresflx.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function initSettings() {
  const settings = [
    {
      key: 'global_free_exploration',
      value: false,
      description: 'Active le mode exploration libre pour tous les utilisateurs (déverrouille toutes les villes et missions).'
    },
    {
      key: 'xp_multiplier',
      value: 1,
      description: 'Multiplicateur de gain d\'XP global.'
    }
  ];

  const { data, error } = await supabase
    .from('app_settings')
    .insert(settings)
    .select();
  
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Settings Initialized:', data);
  }
}

initSettings();
