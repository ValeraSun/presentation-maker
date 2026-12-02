import styles from "./Button.module.css";

type ButtonProps = {
	text: string;
	type?: "button" | "submit";
	onClick?: () => void;
	disabled?: boolean;
	className?: string;
};

function Button({ text, type = "button", onClick, disabled, className = "" }: ButtonProps) {
	return (
		<button className={`${styles.button} ${className}`} type={type} onClick={onClick} disabled={disabled}>
			{text}
		</button>
	);
}

export { Button };
