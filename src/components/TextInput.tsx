import styles from "./TextInput.module.css";

type TextInputProps = {
	id?: string;
	value?: string;
	placeholder?: string;
	type?: "text" | "color" | "number" | "url";
	name?: string;
	onChange?: (value: string) => void;
	className?: string;
};

function TextInput({
	id,
	value,
	placeholder,
	type = "text",
	name,
	onChange,
	className = "",
}: TextInputProps) {
	return (
		<input
			id={id}
			className={`${styles.input} ${className}`}
			name={name}
			type={type}
			value={value}
			placeholder={placeholder}
			onChange={
				onChange ? (event) => onChange(event.currentTarget.value) : undefined
			}
		/>
	);
}

export { TextInput };
