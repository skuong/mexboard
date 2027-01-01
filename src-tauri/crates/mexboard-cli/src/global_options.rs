use clap::builder::BoolishValueParser;
use clap::Args;

#[derive(Debug, Clone, Args)]
#[command(next_help_heading = "Global options")]
pub struct GlobalOptions {
    #[arg(
        long,
        global = true,
        env = "MXB_JSON",
        value_parser = BoolishValueParser::new(),
        default_value_t = false,
        help = "Print JSON instead of text. MXB_JSON=1 turns it on for a whole session"
    )]
    pub json: bool,
    #[arg(long, global = true, help = "Turn off colors. NO_COLOR does the same")]
    pub no_color: bool,
    #[arg(
        short,
        long,
        global = true,
        help = "Print only the data, no confirmations"
    )]
    pub quiet: bool,
    #[arg(
        short,
        long,
        global = true,
        help = "Show each call to the app on stderr"
    )]
    pub verbose: bool,
    #[arg(
        long,
        global = true,
        help = "Never ask a question; fail instead when a yes is needed"
    )]
    pub no_input: bool,
    #[arg(
        long,
        global = true,
        help = "Fail instead of starting Mexboard when it isn't running"
    )]
    pub no_start: bool,
    #[arg(
        long,
        global = true,
        value_name = "SECONDS",
        default_value_t = 10,
        help = "Seconds to wait for the app to answer"
    )]
    pub timeout: u64,
}

impl GlobalOptions {
    pub fn with_timeout_at_least(&self, seconds: u64) -> Self {
        Self {
            timeout: self.timeout.max(seconds),
            ..self.clone()
        }
    }
}
