on run {bundledMxb}
	do shell script "/bin/mkdir -p /usr/local/bin && /bin/ln -sfn " & quoted form of bundledMxb & " /usr/local/bin/mxb" with prompt "Mexboard wants to let your terminal find mxb." with administrator privileges
end run
